import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'
import tls from 'node:tls'
import type { Security } from '@mailroom/shared'
import { ImapFlow } from 'imapflow'
import nodemailer from 'nodemailer'
import type { schema } from '../db'
import { decryptSecret } from '../lib/crypto'
import { log, safeJson } from '../lib/log'

export type MailboxRow = typeof schema.mailboxes.$inferSelect

export interface ConnectionSettings {
	username: string
	password: string
	imapHost: string
	imapPort: number
	imapSecurity: Security
	smtpHost: string
	smtpPort: number
	smtpSecurity: Security
}

export const settingsOf = (m: MailboxRow): ConnectionSettings => ({
	username: m.username,
	password: decryptSecret(m.secret),
	imapHost: m.imapHost,
	imapPort: m.imapPort,
	imapSecurity: m.imapSecurity,
	smtpHost: m.smtpHost,
	smtpPort: m.smtpPort,
	smtpSecurity: m.smtpSecurity,
})

// Self-signed certificates are only accepted for hosts that are clearly local test servers.
const isLocalHost = (host: string) => host === 'localhost' || host === '127.0.0.1' || host.endsWith('.test')

const imapLogger = (tag: string) => {
	const l = log.child({ imap: tag })
	return {
		debug: () => {},
		info: () => {},
		// imapflow logs the raw socket error. A TLS error holds the peer certificate, which can be circular,
		// and a throw here (inside the socket's error handler) took the whole process down.
		warn: (o: object) => l.warn('imap', { detail: safeJson(o).slice(0, 500) }),
		error: (o: object) => l.error('imap', { detail: safeJson(o).slice(0, 500) }),
	}
}

export function imapClient(s: ConnectionSettings, tag: string) {
	return new ImapFlow({
		host: s.imapHost,
		port: s.imapPort,
		secure: s.imapSecurity === 'tls',
		doSTARTTLS: s.imapSecurity === 'starttls' ? true : s.imapSecurity === 'none' ? false : undefined,
		auth: { user: s.username, pass: s.password },
		tls: { rejectUnauthorized: !isLocalHost(s.imapHost), minVersion: 'TLSv1.2' },
		logger: imapLogger(tag),
		clientInfo: { name: 'Mailroom', version: '1.0' },
		connectionTimeout: 30_000,
		greetingTimeout: 20_000,
		socketTimeout: 10 * 60_000,
		// Breaks and restarts IDLE every 20 minutes: some servers drop IDLE after 30 without telling
		maxIdleTime: 20 * 60_000,
		qresync: false,
	})
}

// Shared-hosting firewalls (cPanel's CSF and the like) ban an IP that opens many connections in a short
// time. New connections to one server are spaced out, keyed by IP since many mail.<domain> names point at
// the same machine, so a worker restart no longer opens twenty connections in the same second.
const CONNECT_GAP_MS = 2_000
const nextConnect = new Map<string, number>()

/** Waits for this process's turn to open a connection to `host`. */
export async function connectSlot(host: string) {
	const key = await lookup(host).then(
		r => r.address,
		() => host.toLowerCase(),
	)
	const now = Date.now()
	const at = Math.max(now, nextConnect.get(key) ?? 0)
	nextConnect.set(key, at + CONNECT_GAP_MS)
	if (at > now) await new Promise(r => setTimeout(r, at - now))
}

export function smtpTransport(s: ConnectionSettings) {
	return nodemailer.createTransport({
		host: s.smtpHost,
		port: s.smtpPort,
		secure: s.smtpSecurity === 'tls',
		requireTLS: s.smtpSecurity === 'starttls',
		ignoreTLS: s.smtpSecurity === 'none',
		auth: { user: s.username, pass: s.password },
		tls: { rejectUnauthorized: !isLocalHost(s.smtpHost), minVersion: 'TLSv1.2' },
		connectionTimeout: 30_000,
		greetingTimeout: 20_000,
		socketTimeout: 120_000,
	})
}

/**
 * nodemailer reports every socket and TLS failure as ESOCKET (a certificate for another host included),
 * so the real cause is read from the message.
 */
function socketCode(message: string) {
	if (/altnames/i.test(message)) return 'ERR_TLS_CERT_ALTNAME_INVALID'
	if (/self[- ]signed/i.test(message)) return 'DEPTH_ZERO_SELF_SIGNED_CERT'
	if (/certificate has expired/i.test(message)) return 'CERT_HAS_EXPIRED'
	if (/ECONNREFUSED/.test(message)) return 'ECONNREFUSED'
	if (/ENOTFOUND|getaddrinfo/.test(message)) return 'ENOTFOUND'
	if (/ETIMEDOUT|timed? ?out/i.test(message)) return 'ETIMEDOUT'
	return 'ESOCKET'
}

type ErrorLike = {
	message?: string
	code?: string
	responseText?: string
	authenticationFailed?: boolean
	response?: string
	cert?: PeerCertificate
}
type PeerCertificate = { subject?: { CN?: string | string[] }; subjectaltname?: string }

const errorCode = (e: ErrorLike | undefined) => (e?.code === 'ESOCKET' ? socketCode(e.message ?? '') : e?.code)

const isAuthError = (e: ErrorLike | undefined) =>
	!!e?.authenticationFailed ||
	/auth|credentials|login|535|password/i.test(`${e?.responseText ?? ''} ${e?.response ?? ''} ${e?.message ?? ''}`)

/** "DNS:mail.example.com, DNS:*.example.com, IP Address:1.2.3.4" as a list of names */
const certNames = (cert?: PeerCertificate) =>
	(cert?.subjectaltname ?? '')
		.split(',')
		.map(n => n.trim().replace(/^(DNS|IP Address):/, ''))
		.filter(Boolean)

/** The one host name a certificate is for, when it names a single usable one (not a wildcard). */
function certHostOf(cert?: PeerCertificate): string | null {
	const names = certNames(cert)
		.filter(n => !n.includes('*'))
		.map(n => n.toLowerCase())
	const cn = typeof cert?.subject?.CN === 'string' ? cert.subject.CN.toLowerCase() : null
	if (cn && !cn.includes('*') && (!names.length || names.includes(cn))) return cn
	return names.length === 1 ? (names[0] ?? null) : null
}

/** For a certificate issued to another host name: that host name, so the person can switch to it. */
function certHostFromError(err: unknown) {
	const e = err as ErrorLike | undefined
	return errorCode(e) === 'ERR_TLS_CERT_ALTNAME_INVALID' ? certHostOf(e?.cert) : null
}

/**
 * Shared hosts often serve one certificate for the server's own name (server1.example.net) on every
 * mail.<domain> that points at them. Returns that name when the certificate on host:port is trusted
 * but issued for another host, or null.
 */
export function certificateHostFor(host: string, port: number): Promise<string | null> {
	return new Promise(resolve => {
		// SNI can't carry an IP address (Bun throws for one)
		const servername = isIP(host) ? undefined : host
		let socket: tls.TLSSocket
		try {
			socket = tls.connect({ host, port, servername, rejectUnauthorized: false, minVersion: 'TLSv1.2' })
		} catch {
			return resolve(null)
		}
		const done = (value: string | null) => {
			socket.destroy()
			resolve(value)
		}
		socket.setTimeout(5000, () => done(null))
		socket.once('error', () => done(null))
		socket.once('secureConnect', () => {
			// Node and Bun give the code as a string, the types say Error. Any other failure (self-signed,
			// expired) means the certificate is not trusted for any name.
			const failure = socket.authorizationError as unknown
			const code = typeof failure === 'string' ? failure : (failure as { code?: string } | null)?.code
			done(code === 'ERR_TLS_CERT_ALTNAME_INVALID' ? certHostOf(socket.getPeerCertificate()) : null)
		})
	})
}

/**
 * What kind of failure an error is, for how long to wait before trying again: a wrong password or a
 * server that doesn't answer is retried slowly.
 */
export type ConnectionFailure = 'auth' | 'timeout' | 'unreachable' | 'other'
export function connectionFailure(err: unknown): ConnectionFailure {
	const e = err as ErrorLike | undefined
	if (isAuthError(e)) return 'auth'
	switch (errorCode(e)) {
		case 'ETIMEDOUT':
		case 'CONNECT_TIMEOUT':
		case 'GREETING_TIMEOUT':
			return 'timeout'
		case 'ECONNREFUSED':
		case 'ECONNRESET':
		case 'EHOSTUNREACH':
		case 'ENETUNREACH':
		case 'ENOTFOUND':
		case 'EAI_AGAIN':
			return 'unreachable'
	}
	return 'other'
}

/** Turns an IMAP/SMTP error into something a person can act on. */
export function describeConnectionError(err: unknown): string {
	const e = err as ErrorLike | undefined
	if (isAuthError(e))
		return `Sign-in was rejected${e?.responseText ? `: ${e.responseText}` : ''}. Check the username and password (some providers need an app password).`
	switch (errorCode(e)) {
		case 'ENOTFOUND':
		case 'EAI_AGAIN':
		case 'EDNS':
			return 'The server name could not be found. Check the host.'
		case 'ECONNREFUSED':
			return 'The server refused the connection. Check the port.'
		case 'ETIMEDOUT':
		case 'CONNECT_TIMEOUT':
		case 'GREETING_TIMEOUT':
			return 'The server did not answer in time. Check the host, port and security setting.'
		case 'CERT_HAS_EXPIRED':
			return 'The server certificate has expired.'
		case 'ERR_TLS_CERT_ALTNAME_INVALID': {
			const names = certNames(e?.cert).slice(0, 4)
			return names.length
				? `The server's certificate is for ${names.join(', ')}, not this host name. Use one of those as the host.`
				: 'The server certificate does not match this host name. Use the host name the certificate was issued for.'
		}
		case 'DEPTH_ZERO_SELF_SIGNED_CERT':
		case 'SELF_SIGNED_CERT_IN_CHAIN':
			return 'The server uses a self-signed certificate.'
	}
	if (/wrong version number|ssl3_get_record|packet length too long/i.test(e?.message ?? ''))
		return 'TLS failed. The port probably expects a different security setting (993/465 use TLS, 143/587 use STARTTLS).'
	return e?.responseText || e?.message || 'Unknown error'
}

/** A failed test, with the certificate's host name when that is the fix. */
const failedTest = (err: unknown) => {
	const certHost = certHostFromError(err)
	return { ok: false as const, error: describeConnectionError(err), ...(certHost ? { certHost } : {}) }
}

export async function testImap(s: ConnectionSettings) {
	const client = imapClient(s, `test:${s.username}`)
	try {
		await client.connect()
		const list = await client.list()
		return { ok: true as const, folders: list.length }
	} catch (err) {
		return failedTest(err)
	} finally {
		await client.logout().catch(() => client.close())
	}
}

export async function testSmtp(s: ConnectionSettings) {
	const transport = smtpTransport(s)
	try {
		await transport.verify()
		return { ok: true as const }
	} catch (err) {
		return failedTest(err)
	} finally {
		transport.close()
	}
}
