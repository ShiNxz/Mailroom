import type { ApiMailbox } from '@mailroom/shared'
import { and, desc, eq, gt, isNull } from 'drizzle-orm'
import { Elysia, t } from 'elysia'
import { type ApiTokenRow, apiTokenAuth, type UserRow } from '../auth'
import { sessionAuth } from '../context'
import { db, schema } from '../db'
import { HttpError, notFound } from '../lib/http'
import { log } from '../lib/log'
import { accessOf, callApi, levelOf, publicOrigin, resourceMetadataUrl, ToolError } from './common'
import { checkInput, type Tool, type ToolContext, TOOLS } from './tools'

// The MCP endpoint (public at /api/mcp): stateless Streamable HTTP. An AI app POSTs JSON-RPC and gets JSON
// back; there is no session and no event stream. Auth is a bearer token: an MCP connection's OAuth access
// token, or an API token for apps that can't do OAuth.

const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26']
const MAX_BODY = 1024 * 1024

const CORS = {
	'access-control-allow-origin': '*',
	'access-control-allow-methods': 'POST, OPTIONS',
	'access-control-allow-headers': 'authorization, content-type, accept, mcp-protocol-version, mcp-session-id',
	'access-control-expose-headers': 'www-authenticate, mcp-session-id',
}

const respond = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
	new Response(body === null ? null : JSON.stringify(body), {
		status,
		headers: {
			...(body === null ? {} : { 'content-type': 'application/json' }),
			'cache-control': 'no-store',
			...CORS,
			...headers,
		},
	})

/** The 401 that starts an app's OAuth: it points at the protected resource metadata (RFC 9728). */
function challenge(origin: string, error?: string) {
	const parts = [`resource_metadata="${resourceMetadataUrl(origin)}"`, 'scope="mail:read"']
	if (error) parts.push('error="invalid_token"', `error_description="${error}"`)
	return respond({ error: error ?? 'Connect this app to Mailroom first' }, 401, {
		'www-authenticate': `Bearer ${parts.join(', ')}`,
	})
}

const allowed = (tool: Tool, token: ApiTokenRow) => levelOf(token)[tool.needs]

const ACCESS_TEXT = {
	read: 'read mail',
	draft: 'read mail, organize it and write drafts (the person sends them)',
	send: 'read mail, organize it, write drafts and send',
}

async function instructions(ctx: ToolContext) {
	const boxes = (
		await callApi<{ mailboxes: ApiMailbox[] }>(ctx.bearer, 'GET', '/mailboxes').catch(() => ({ mailboxes: [] }))
	).mailboxes
	const level = levelOf(ctx.token)
	return [
		`Mailroom is ${ctx.user.name}'s email client.`,
		`This connection can ${ACCESS_TEXT[accessOf(ctx.token)]} in: ${boxes.map(b => b.address).join(', ') || 'no mailboxes'}.`,
		'Find mail with search_threads and read a conversation with get_thread.',
		level.send
			? 'Sends wait in the outbox for a few seconds before going out; cancel_send stops one. Confirm with the person before sending unless they asked you to send.'
			: level.draft
				? 'Drafts land in Drafts in Mailroom, where the person reviews and sends them.'
				: '',
	]
		.filter(Boolean)
		.join(' ')
}

const describe = (tool: Tool) => ({
	name: tool.name,
	title: tool.title,
	description: tool.description,
	inputSchema: tool.input,
	annotations: {
		title: tool.title,
		readOnlyHint: tool.needs === 'read',
		destructiveHint: tool.annotations?.destructiveHint ?? false,
		idempotentHint: tool.needs === 'read' || (tool.annotations?.idempotentHint ?? false),
		openWorldHint: tool.annotations?.openWorldHint ?? false,
	},
})

type RpcMessage = { jsonrpc?: unknown; id?: string | number | null; method?: unknown; params?: unknown }
const rpcError = (id: RpcMessage['id'], code: number, message: string) => ({
	jsonrpc: '2.0',
	id: id ?? null,
	error: { code, message },
})
const rpcResult = (id: RpcMessage['id'], result: unknown) => ({ jsonrpc: '2.0', id, result })

const NEEDS_TEXT = { read: 'read mail', organize: 'organize mail', draft: 'write drafts', send: 'send mail' }
const LEVEL_FOR = {
	read: 'Read only',
	organize: 'Read and write drafts',
	draft: 'Read and write drafts',
	send: 'Read and send',
}

async function callTool(ctx: ToolContext, params: Record<string, unknown>) {
	const name = String(params.name ?? '')
	const tool = TOOLS.find(t => t.name === name)
	const fail = (text: string) => ({ content: [{ type: 'text', text }], isError: true })
	if (!tool) return fail(`There is no tool ${name}`)
	if (!allowed(tool, ctx.token))
		return fail(
			`This connection can't ${NEEDS_TEXT[tool.needs]}. Ask the person to connect the app to Mailroom again and choose "${LEVEL_FOR[tool.needs]}".`,
		)
	const started = Date.now()
	try {
		const args = checkInput(tool, params.arguments)
		const result = await tool.run(ctx, args)
		log.info('mcp tool', { tool: name, token: ctx.token.id, ok: true, ms: Date.now() - started })
		return { content: [{ type: 'text', text: JSON.stringify(result) }], isError: false }
	} catch (err) {
		const known = err instanceof ToolError || err instanceof HttpError
		log[known ? 'info' : 'error']('mcp tool', { tool: name, token: ctx.token.id, ok: false, err: err as Error })
		return fail(known ? (err as Error).message : 'Something went wrong in Mailroom. Try again in a moment.')
	}
}

async function handleMessage(ctx: ToolContext, msg: RpcMessage) {
	if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0') return rpcError(null, -32600, 'Invalid request')
	// Notifications (no id) and responses get nothing back
	if (!('id' in msg) || msg.method === undefined) return null
	const params = (msg.params && typeof msg.params === 'object' ? msg.params : {}) as Record<string, unknown>
	switch (msg.method) {
		case 'initialize': {
			const asked = String(params.protocolVersion ?? '')
			return rpcResult(msg.id, {
				protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0],
				capabilities: { tools: { listChanged: false } },
				serverInfo: { name: 'mailroom', title: 'Mailroom', version: '1.0.0' },
				instructions: await instructions(ctx),
			})
		}
		case 'ping':
			return rpcResult(msg.id, {})
		case 'tools/list':
			return rpcResult(msg.id, { tools: TOOLS.filter(t => allowed(t, ctx.token)).map(describe) })
		case 'tools/call':
			return rpcResult(msg.id, await callTool(ctx, params))
		default:
			return rpcError(msg.id, -32601, `Method not found: ${String(msg.method)}`)
	}
}

const notAllowed = () =>
	respond({ error: 'Send JSON-RPC with POST. This server has no event stream.' }, 405, { allow: 'POST' })

export const mcpRoutes = new Elysia()
	.options('/mcp', () => respond(null, 204))
	.get('/mcp', notAllowed)
	.delete('/mcp', notAllowed)
	.post(
		'/mcp',
		async ({ request }) => {
			const origin = publicOrigin(request)
			const version = request.headers.get('mcp-protocol-version')
			if (version && !VERSIONS.includes(version))
				return respond(
					{ error: `Unsupported MCP protocol version ${version}. Mailroom speaks ${VERSIONS.join(', ')}.` },
					400,
				)

			// Bearer only: a browser's session cookie never works here
			const header = request.headers.get('authorization') ?? ''
			const bearer = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
			if (!bearer) return challenge(origin)
			const auth = await apiTokenAuth(bearer)
			if (!auth) return challenge(origin, 'The token is expired or was revoked')
			if (!auth.token.canRead)
				return respond({ error: 'This token cannot read mail, so it cannot be used over MCP' }, 403)

			const raw = await request.text()
			if (raw.length > MAX_BODY) return respond(rpcError(null, -32600, 'Request too large'), 413)
			let body: unknown
			try {
				body = JSON.parse(raw)
			} catch {
				return respond(rpcError(null, -32700, 'Parse error'), 400)
			}
			const ctx: ToolContext = { bearer, user: auth.user as UserRow, token: auth.token, origin }
			if (Array.isArray(body)) {
				if (!body.length || body.length > 20)
					return respond(rpcError(null, -32600, 'Send 1 to 20 messages in a batch'), 400)
				const out = (await Promise.all(body.map(m => handleMessage(ctx, m as RpcMessage)))).filter(Boolean)
				return out.length ? respond(out) : respond(null, 202)
			}
			const out = await handleMessage(ctx, body as RpcMessage)
			return out ? respond(out) : respond(null, 202)
		},
		{ parse: 'none' },
	)

	// Settings > AI assistants: the person's connected AI apps
	.group('/mcp/connections', app =>
		app
			.use(sessionAuth)
			.get('/', async ({ user }) => {
				const rows = await db
					.select({ token: schema.apiTokens, uri: schema.oauthClients.uri })
					.from(schema.apiTokens)
					.leftJoin(schema.oauthClients, eq(schema.oauthClients.id, schema.apiTokens.clientId))
					.where(
						and(
							eq(schema.apiTokens.userId, user.id),
							eq(schema.apiTokens.kind, 'mcp'),
							isNull(schema.apiTokens.revokedAt),
							gt(schema.apiTokens.expiresAt, new Date()),
						),
					)
					.orderBy(desc(schema.apiTokens.createdAt))
				return {
					connections: rows.map(({ token, uri }) => ({
						id: token.id,
						name: token.name,
						uri,
						access: accessOf(token),
						scope: token.scope,
						createdAt: token.createdAt.toISOString(),
						lastUsedAt: token.lastUsedAt?.toISOString() ?? null,
					})),
				}
			})
			// Instant: the next call with its token is refused
			.delete(
				'/:id',
				async ({ user, params }) => {
					const [row] = await db
						.update(schema.apiTokens)
						.set({ revokedAt: new Date() })
						.where(
							and(
								eq(schema.apiTokens.id, params.id),
								eq(schema.apiTokens.userId, user.id),
								eq(schema.apiTokens.kind, 'mcp'),
								isNull(schema.apiTokens.revokedAt),
							),
						)
						.returning({ id: schema.apiTokens.id })
					if (!row) throw notFound('No such connection')
					return { ok: true }
				},
				{ params: t.Object({ id: t.String({ maxLength: 40 }) }) },
			),
	)
