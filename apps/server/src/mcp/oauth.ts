import { createHash } from 'node:crypto'
import { and, eq, gt, isNull, lt, or, sql } from 'drizzle-orm'
import { Elysia, t } from 'elysia'
import { API_TOKEN_PREFIX } from '../auth'
import { clientIp, sessionAuth } from '../context'
import { db, schema } from '../db'
import { HttpError } from '../lib/http'
import { randomToken, sha256 } from '../lib/ids'
import { log } from '../lib/log'
import { redis } from '../lib/redis'
import { checkScope } from '../routes/tokens'
import { type Access, MCP_PATH, mcpUrl, publicOrigin } from './common'

// OAuth 2.1 for AI apps connecting over MCP, so nobody copies a token: the app finds this server from the
// MCP endpoint's 401 (RFC 9728), registers itself (RFC 7591), sends the person to /oauth/authorize in
// the web app to sign in and approve (PKCE S256 only), and swaps the code for an access token (an hour)
// and a refresh token (rotated on each use; the connection lapses after 30 days without use).
// Public paths are /api/oauth/*; the web app also maps /.well-known/oauth-* here.

const ACCESS_TTL = 3600
const REFRESH_TTL = 30 * 86400
const CODE_TTL = 5 * 60
const SCOPES = ['mail:read', 'mail:draft', 'mail:send']
const scopeString = (access: Access) =>
	access === 'send' ? 'mail:read mail:draft mail:send' : access === 'draft' ? 'mail:read mail:draft' : 'mail:read'

const CORS = {
	'access-control-allow-origin': '*',
	'access-control-allow-methods': 'GET, POST, OPTIONS',
	'access-control-allow-headers': 'authorization, content-type, mcp-protocol-version',
	'access-control-max-age': '86400',
}

const json = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...CORS },
	})
const oauthError = (error: string, description: string, status = 400) =>
	json({ error, error_description: description }, status)

export function authorizationServerMetadata(origin: string) {
	return {
		issuer: origin,
		authorization_endpoint: `${origin}/oauth/authorize`,
		token_endpoint: `${origin}/api/oauth/token`,
		registration_endpoint: `${origin}/api/oauth/register`,
		revocation_endpoint: `${origin}/api/oauth/revoke`,
		response_types_supported: ['code'],
		response_modes_supported: ['query'],
		grant_types_supported: ['authorization_code', 'refresh_token'],
		code_challenge_methods_supported: ['S256'],
		token_endpoint_auth_methods_supported: ['none'],
		revocation_endpoint_auth_methods_supported: ['none'],
		scopes_supported: SCOPES,
		authorization_response_iss_parameter_supported: true,
	}
}

export function protectedResourceMetadata(origin: string) {
	return {
		resource: mcpUrl(origin),
		authorization_servers: [origin],
		scopes_supported: SCOPES,
		bearer_methods_supported: ['header'],
		resource_name: 'Mailroom',
	}
}

// --- Redirect URIs -------------------------------------------------------------------------------

const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]'])
const BAD_SCHEMES = new Set(['javascript:', 'data:', 'file:', 'vbscript:', 'blob:', 'about:', 'ftp:', 'ws:', 'wss:'])

/** https anywhere, http only to this computer (desktop apps), or a desktop app's own scheme (cursor://). */
function validRedirect(uri: string) {
	let u: URL
	try {
		u = new URL(uri)
	} catch {
		return false
	}
	if (u.hash || uri.length > 2000) return false
	if (u.protocol === 'https:') return true
	if (u.protocol === 'http:') return LOOPBACK.has(u.hostname)
	return /^[a-z][a-z0-9+.-]*:$/.test(u.protocol) && !BAD_SCHEMES.has(u.protocol)
}

/** Exact match, except a loopback address may use any port (RFC 8252: the app picks a free one). */
function sameRedirect(registered: string, requested: string) {
	if (registered === requested) return true
	try {
		const a = new URL(registered)
		const b = new URL(requested)
		return (
			a.protocol === 'http:' &&
			b.protocol === 'http:' &&
			LOOPBACK.has(a.hostname) &&
			a.hostname === b.hostname &&
			a.pathname === b.pathname &&
			a.search === b.search
		)
	} catch {
		return false
	}
}

// --- Authorization requests ----------------------------------------------------------------------

const AuthorizeT = t.Object({
	client_id: t.String({ maxLength: 100 }),
	redirect_uri: t.Optional(t.String({ maxLength: 2000 })),
	response_type: t.Optional(t.String({ maxLength: 50 })),
	code_challenge: t.Optional(t.String({ maxLength: 200 })),
	code_challenge_method: t.Optional(t.String({ maxLength: 20 })),
	state: t.Optional(t.String({ maxLength: 2000 })),
	scope: t.Optional(t.String({ maxLength: 1000 })),
	resource: t.Optional(t.String({ maxLength: 2000 })),
	prompt: t.Optional(t.String({ maxLength: 50 })),
})
type AuthorizeParams = typeof AuthorizeT.static

/** Checks an authorization request before anyone is asked to approve it. Never redirects to an unchecked URI. */
async function readAuthorize(p: AuthorizeParams) {
	const [client] = await db.select().from(schema.oauthClients).where(eq(schema.oauthClients.id, p.client_id))
	if (!client) throw new HttpError(400, 'This app is not registered with Mailroom. Connect it again from the app.')
	const redirectUri = p.redirect_uri ?? (client.redirectUris.length === 1 ? client.redirectUris[0] : undefined)
	if (!redirectUri || !client.redirectUris.some(r => sameRedirect(r, redirectUri)))
		throw new HttpError(400, "The app's return address doesn't match what it registered")
	if (p.response_type !== 'code') throw new HttpError(400, 'The app asked for an unsupported response type')
	if (p.code_challenge_method !== 'S256' || !/^[A-Za-z0-9_-]{43,128}$/.test(p.code_challenge ?? ''))
		throw new HttpError(400, "The app didn't send a PKCE challenge (S256), which Mailroom requires")
	if (p.prompt === 'none') throw new HttpError(400, 'Mailroom always asks before connecting an app')
	if (p.resource) {
		let path = ''
		try {
			path = new URL(p.resource).pathname.replace(/\/$/, '')
		} catch {}
		if (path !== MCP_PATH) throw new HttpError(400, "The app asked for access to something that isn't Mailroom's MCP")
	}
	return { client, redirectUri, challenge: p.code_challenge!, state: p.state }
}

function backTo(redirectUri: string, origin: string, params: Record<string, string | undefined>) {
	const url = new URL(redirectUri)
	for (const [k, v] of Object.entries(params)) if (v !== undefined) url.searchParams.set(k, v)
	url.searchParams.set('iss', origin)
	return url.toString()
}

// --- Request bodies ------------------------------------------------------------------------------

/** Token requests come form-encoded (some apps send JSON); read either, small. */
async function readForm(request: Request): Promise<Record<string, string>> {
	const raw = await request.text()
	if (raw.length > 20_000) throw new HttpError(413, 'Request too large')
	if ((request.headers.get('content-type') ?? '').includes('application/json')) {
		try {
			const data = JSON.parse(raw) as Record<string, unknown>
			return Object.fromEntries(
				Object.entries(data)
					.filter(([, v]) => typeof v === 'string' || typeof v === 'number')
					.map(([k, v]) => [k, String(v)]),
			)
		} catch {
			return {}
		}
	}
	return Object.fromEntries(new URLSearchParams(raw))
}

const pkce = (verifier: string) => createHash('sha256').update(verifier).digest('base64url')

function newPair() {
	const access = `${API_TOKEN_PREFIX}at_${randomToken(32)}`
	const refresh = `${API_TOKEN_PREFIX}rt_${randomToken(32)}`
	const now = Date.now()
	return {
		access,
		refresh,
		values: {
			tokenHash: sha256(access),
			prefix: access.slice(0, 12),
			refreshHash: sha256(refresh),
			accessExpiresAt: new Date(now + ACCESS_TTL * 1000),
			expiresAt: new Date(now + REFRESH_TTL * 1000),
		},
	}
}

const tokenResponse = (pair: ReturnType<typeof newPair>, access: Access) =>
	json({
		access_token: pair.access,
		token_type: 'Bearer',
		expires_in: ACCESS_TTL,
		refresh_token: pair.refresh,
		scope: scopeString(access),
	})

// --- Routes --------------------------------------------------------------------------------------

export const oauthRoutes = new Elysia({ prefix: '/oauth' })
	.options('/*', () => new Response(null, { status: 204, headers: CORS }))
	.get('/metadata/authorization-server', ({ request }) => json(authorizationServerMetadata(publicOrigin(request))))
	.get('/metadata/protected-resource', ({ request }) => json(protectedResourceMetadata(publicOrigin(request))))

	// Dynamic client registration: any AI app may register; nothing works until a person approves it
	.post(
		'/register',
		async ({ request }) => {
			const key = `oauth:reg:${clientIp(request.headers)}:${Math.floor(Date.now() / 3_600_000)}`
			const n = await redis.incr(key)
			if (n === 1) await redis.expire(key, 3700)
			if (n > 30) return oauthError('too_many_requests', 'Too many registrations from this address. Try later.', 429)

			let body: Record<string, unknown>
			try {
				const raw = await request.text()
				if (raw.length > 20_000) return oauthError('invalid_client_metadata', 'Registration too large')
				body = JSON.parse(raw)
			} catch {
				return oauthError('invalid_client_metadata', 'Send the registration as JSON')
			}
			const uris = body.redirect_uris
			if (!Array.isArray(uris) || !uris.length || uris.length > 10 || !uris.every(u => typeof u === 'string'))
				return oauthError('invalid_redirect_uri', 'Give 1 to 10 redirect_uris')
			const bad = (uris as string[]).find(u => !validRedirect(u))
			if (bad)
				return oauthError(
					'invalid_redirect_uri',
					`${bad.slice(0, 200)} can't be used: use https, http to localhost, or the app's own scheme`,
				)
			const name =
				typeof body.client_name === 'string' && body.client_name.trim()
					? body.client_name.trim().replace(/\s+/g, ' ').slice(0, 80)
					: 'AI app'
			const uri =
				typeof body.client_uri === 'string' && /^https:\/\//.test(body.client_uri)
					? body.client_uri.slice(0, 500)
					: null

			// Registrations nobody approved go after a day, so a flood can't pile up
			await db
				.delete(schema.oauthClients)
				.where(
					and(isNull(schema.oauthClients.approvedAt), lt(schema.oauthClients.createdAt, sql`now() - interval '1 day'`)),
				)
			const [client] = await db
				.insert(schema.oauthClients)
				.values({ name, uri, redirectUris: uris as string[] })
				.returning()
			log.info('mcp app registered', { client: client!.id, name })
			return json(
				{
					client_id: client!.id,
					client_id_issued_at: Math.floor(client!.createdAt.getTime() / 1000),
					client_name: name,
					...(uri ? { client_uri: uri } : {}),
					redirect_uris: uris,
					grant_types: ['authorization_code', 'refresh_token'],
					response_types: ['code'],
					token_endpoint_auth_method: 'none',
				},
				201,
			)
		},
		{ parse: 'none' },
	)

	.post(
		'/token',
		async ({ request }) => {
			let form: Record<string, string>
			try {
				form = await readForm(request)
			} catch {
				return oauthError('invalid_request', 'Request too large')
			}

			if (form.grant_type === 'authorization_code') {
				if (!form.code || !form.code_verifier || !form.client_id)
					return oauthError('invalid_request', 'Send code, code_verifier and client_id')
				// Claimed once: a second try with the same code finds nothing
				const [code] = await db
					.update(schema.oauthCodes)
					.set({ usedAt: new Date() })
					.where(
						and(
							eq(schema.oauthCodes.codeHash, sha256(form.code)),
							isNull(schema.oauthCodes.usedAt),
							gt(schema.oauthCodes.expiresAt, new Date()),
						),
					)
					.returning()
				if (!code) return oauthError('invalid_grant', 'The code is unknown, already used or expired')
				if (code.clientId !== form.client_id) return oauthError('invalid_grant', 'The code belongs to another app')
				if (form.redirect_uri && form.redirect_uri !== code.redirectUri)
					return oauthError('invalid_grant', "redirect_uri doesn't match the authorization request")
				if (pkce(form.code_verifier) !== code.codeChallenge)
					return oauthError('invalid_grant', "code_verifier doesn't match the challenge")
				const [client] = await db.select().from(schema.oauthClients).where(eq(schema.oauthClients.id, code.clientId))
				if (!client) return oauthError('invalid_client', 'This app is no longer registered')

				const access: Access = code.canSend ? 'send' : code.canDraft ? 'draft' : 'read'
				const pair = newPair()
				await db.insert(schema.apiTokens).values({
					userId: code.userId,
					kind: 'mcp',
					name: client.name,
					canRead: true,
					canDraft: code.canDraft || code.canSend,
					canSend: code.canSend,
					scope: code.scope,
					clientId: client.id,
					...pair.values,
				})
				if (!client.approvedAt)
					await db
						.update(schema.oauthClients)
						.set({ approvedAt: new Date() })
						.where(eq(schema.oauthClients.id, client.id))
				log.info('mcp app connected', { client: client.id, name: client.name, user: code.userId, access })
				return tokenResponse(pair, access)
			}

			if (form.grant_type === 'refresh_token') {
				if (!form.refresh_token) return oauthError('invalid_request', 'Send refresh_token')
				const oldHash = sha256(form.refresh_token)
				const [row] = await db
					.select({ token: schema.apiTokens, disabled: schema.users.disabled })
					.from(schema.apiTokens)
					.innerJoin(schema.users, eq(schema.users.id, schema.apiTokens.userId))
					.where(
						and(
							eq(schema.apiTokens.refreshHash, oldHash),
							eq(schema.apiTokens.kind, 'mcp'),
							isNull(schema.apiTokens.revokedAt),
						),
					)
				const token = row?.token
				if (!token || row.disabled || (token.expiresAt && token.expiresAt.getTime() < Date.now()))
					return oauthError('invalid_grant', 'This connection ended. Connect the app to Mailroom again.')
				if (form.client_id && form.client_id !== token.clientId)
					return oauthError('invalid_grant', 'The refresh token belongs to another app')
				// Rotate: the old refresh token stops working, and two refreshes racing get one winner
				const pair = newPair()
				const [updated] = await db
					.update(schema.apiTokens)
					.set(pair.values)
					.where(and(eq(schema.apiTokens.id, token.id), eq(schema.apiTokens.refreshHash, oldHash)))
					.returning({ id: schema.apiTokens.id })
				if (!updated) return oauthError('invalid_grant', 'The refresh token was already used')
				return tokenResponse(pair, token.canSend ? 'send' : token.canDraft ? 'draft' : 'read')
			}

			return oauthError('unsupported_grant_type', 'Use authorization_code or refresh_token')
		},
		{ parse: 'none' },
	)

	// RFC 7009: always 200, whether or not the token was known
	.post(
		'/revoke',
		async ({ request }) => {
			const form = await readForm(request).catch(() => ({}) as Record<string, string>)
			if (form.token) {
				const hash = sha256(form.token)
				await db
					.update(schema.apiTokens)
					.set({ revokedAt: new Date() })
					.where(
						and(
							eq(schema.apiTokens.kind, 'mcp'),
							isNull(schema.apiTokens.revokedAt),
							or(eq(schema.apiTokens.tokenHash, hash), eq(schema.apiTokens.refreshHash, hash)),
						),
					)
			}
			return json({})
		},
		{ parse: 'none' },
	)

	// The consent page in the web app: who is asking, and the answer
	.use(sessionAuth)
	.get(
		'/request',
		async ({ query }) => {
			const { client, redirectUri } = await readAuthorize(query)
			let returnsTo = redirectUri
			try {
				const u = new URL(redirectUri)
				returnsTo = u.host || `${u.protocol}//`
			} catch {}
			return {
				client: { id: client.id, name: client.name, uri: client.uri, approvedBefore: !!client.approvedAt },
				returnsTo,
			}
		},
		{ query: AuthorizeT },
	)
	.post(
		'/consent',
		async ({ request, user, body }) => {
			const origin = publicOrigin(request)
			const { client, redirectUri, challenge, state } = await readAuthorize(body.params)
			if (!body.approve) return { url: backTo(redirectUri, origin, { error: 'access_denied', state }) }
			const scope = await checkScope(user, body.scope)
			const code = randomToken(32)
			await db.insert(schema.oauthCodes).values({
				codeHash: sha256(code),
				clientId: client.id,
				userId: user.id,
				redirectUri,
				codeChallenge: challenge,
				canDraft: body.access !== 'read',
				canSend: body.access === 'send',
				scope,
				expiresAt: new Date(Date.now() + CODE_TTL * 1000),
			})
			return { url: backTo(redirectUri, origin, { code, state }) }
		},
		{
			body: t.Object({
				params: AuthorizeT,
				approve: t.Boolean(),
				access: t.Union([t.Literal('read'), t.Literal('draft'), t.Literal('send')]),
				scope: t.Union([
					t.Object({ type: t.Literal('all') }),
					t.Object({
						type: t.Literal('selected'),
						projectIds: t.Array(t.String(), { maxItems: 200 }),
						mailboxIds: t.Array(t.String(), { maxItems: 500 }),
					}),
				]),
			}),
		},
	)
