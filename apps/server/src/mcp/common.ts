import type { ApiTokenRow } from '../auth'
import { env } from '../env'

// Shared by the OAuth endpoints, the MCP endpoint and its tools.

/** Where the MCP endpoint is, seen from outside: the web app passes /api/* to this server. */
export const MCP_PATH = '/api/mcp'

const HOST = /^[a-z0-9.-]+(:\d{1,5})?$/i

/**
 * The origin people reached Mailroom on. The web app forwards the Host it was called with, so the URLs in
 * the OAuth metadata work on every domain Mailroom answers on (mail.lue.my, and emails.start-app.co.il
 * for networks that block lue.my).
 */
export function publicOrigin(request: Request) {
	const host = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim()
	if (host && HOST.test(host)) {
		const proto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() === 'http' ? 'http' : 'https'
		return `${proto}://${host}`
	}
	return env.publicUrl ?? new URL(request.url).origin
}

export const mcpUrl = (origin: string) => `${origin}${MCP_PATH}`
export const resourceMetadataUrl = (origin: string) => `${origin}/.well-known/oauth-protected-resource${MCP_PATH}`

export type Access = 'read' | 'draft' | 'send'

/** What a connection may do. An API token used over MCP keeps its own rules (see context.ts). */
export function levelOf(token: ApiTokenRow) {
	if (token.kind === 'mcp')
		return {
			read: token.canRead,
			organize: token.canDraft || token.canSend,
			draft: token.canDraft || token.canSend,
			send: token.canSend,
		}
	return { read: token.canRead, organize: token.canRead, draft: token.canSend, send: token.canSend }
}

export const accessOf = (token: ApiTokenRow): Access => (token.canSend ? 'send' : token.canDraft ? 'draft' : 'read')

// Tools run the app API's own routes in-process, as the connection's token: the same scope, permissions,
// rate limits and send limits as a script with an API token, with nothing duplicated here.
let handle: ((request: Request) => Promise<Response>) | null = null
export const setAppHandler = (fn: (request: Request) => Promise<Response>) => {
	handle = fn
}

export class ToolError extends Error {}

export async function callApi<T>(bearer: string, method: string, path: string, body?: unknown): Promise<T> {
	if (!handle) throw new Error('MCP is not wired to the app')
	const response = await handle(
		new Request(`http://mailroom.internal${path}`, {
			method,
			headers: {
				authorization: `Bearer ${bearer}`,
				...(body === undefined ? {} : { 'content-type': 'application/json' }),
			},
			body: body === undefined ? undefined : JSON.stringify(body),
		}),
	)
	const data = (await response.json().catch(() => ({}))) as T & { error?: string }
	if (!response.ok) throw new ToolError(data.error ?? `Mailroom answered ${response.status}`)
	return data
}
