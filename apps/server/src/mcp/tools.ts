import type { Address, ApiMailbox, ApiMessage, ApiSend, Message, ThreadRow } from '@mailroom/shared'
import { and, eq } from 'drizzle-orm'
import type { ApiTokenRow, UserRow } from '../auth'
import { db, schema } from '../db'
import { newId } from '../lib/ids'
import { htmlToText } from '../mail/parse'
import { type AddressInput, addresses } from '../routes/app'
import { callApi, ToolError } from './common'

// What an AI app can do with mail over MCP. Every tool calls the app API's own routes as the connection's
// token (callApi), so it reaches exactly the mailboxes and actions the person approved, nothing more.

export interface ToolContext {
	bearer: string
	user: UserRow
	token: ApiTokenRow
	origin: string
}

type Needs = 'read' | 'organize' | 'draft' | 'send'

interface Prop {
	type: 'string' | 'integer' | 'boolean' | 'array'
	description: string
	enum?: string[]
	minimum?: number
	maximum?: number
	maxLength?: number
	items?: { type: 'string' }
	maxItems?: number
}

export interface Tool {
	name: string
	title: string
	description: string
	needs: Needs
	input: { type: 'object'; properties: Record<string, Prop>; required?: string[]; additionalProperties: false }
	annotations?: { destructiveHint?: boolean; idempotentHint?: boolean; openWorldHint?: boolean }
	run: (ctx: ToolContext, args: Record<string, unknown>) => Promise<unknown>
}

const input = (properties: Record<string, Prop>, required: string[] = []): Tool['input'] => ({
	type: 'object',
	properties,
	...(required.length ? { required } : {}),
	additionalProperties: false,
})

// Recipient fields take "a@x.com, Bob <b@y.com>" or a list
const recipients = (description: string): Prop => ({
	type: 'array',
	items: { type: 'string' },
	maxItems: 100,
	description: `${description} Addresses like "a@x.com" or "Name <a@x.com>".`,
})

/** Checks the arguments against the schema; the message goes back to the model so it can fix the call. */
export function checkInput(tool: Tool, raw: unknown): Record<string, unknown> {
	const args = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {}
	const out: Record<string, unknown> = {}
	for (const name of tool.input.required ?? [])
		if (args[name] === undefined || args[name] === null || args[name] === '') throw new ToolError(`${name} is required`)
	for (const [name, value] of Object.entries(args)) {
		const prop = tool.input.properties[name]
		if (!prop)
			throw new ToolError(
				`Unknown argument ${name}. This tool takes: ${Object.keys(tool.input.properties).join(', ') || 'nothing'}`,
			)
		if (value === undefined || value === null) continue
		if (prop.type === 'string') {
			if (typeof value !== 'string') throw new ToolError(`${name} must be a string`)
			if (prop.maxLength && value.length > prop.maxLength) throw new ToolError(`${name} is too long`)
			if (prop.enum && !prop.enum.includes(value))
				throw new ToolError(`${name} must be one of: ${prop.enum.join(', ')}`)
		} else if (prop.type === 'integer') {
			if (typeof value !== 'number' || !Number.isInteger(value)) throw new ToolError(`${name} must be a whole number`)
			if ((prop.minimum !== undefined && value < prop.minimum) || (prop.maximum !== undefined && value > prop.maximum))
				throw new ToolError(`${name} must be between ${prop.minimum} and ${prop.maximum}`)
		} else if (prop.type === 'boolean') {
			if (typeof value !== 'boolean') throw new ToolError(`${name} must be true or false`)
		} else if (prop.type === 'array') {
			// A single recipient as a plain string is fine too
			const list = typeof value === 'string' ? [value] : value
			if (!Array.isArray(list) || !list.every(v => typeof v === 'string'))
				throw new ToolError(`${name} must be a list of strings`)
			if (prop.maxItems && list.length > prop.maxItems) throw new ToolError(`${name} has too many items`)
			out[name] = list
			continue
		}
		out[name] = value
	}
	return out
}

// --- Helpers -------------------------------------------------------------------------------------

const fmt = (a: Address) => (a.name ? `${a.name} <${a.address}>` : a.address)

const escapeHtml = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Plain text from the model to mail HTML: a blank line starts a paragraph, a newline is a line break. */
function textToHtml(text: string) {
	return text
		.replace(/\r\n/g, '\n')
		.trim()
		.split(/\n{2,}/)
		.map(p => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`)
		.join('')
}

/** The person's own signature for the mailbox, or the mailbox's default, like the composer adds. */
async function withSignature(html: string, userId: string, mailboxId: string, include: boolean) {
	if (!include) return html
	const [own] = await db
		.select({ html: schema.signatures.html })
		.from(schema.signatures)
		.where(and(eq(schema.signatures.userId, userId), eq(schema.signatures.mailboxId, mailboxId)))
	const [box] = own
		? []
		: await db
				.select({ html: schema.mailboxes.signature })
				.from(schema.mailboxes)
				.where(eq(schema.mailboxes.id, mailboxId))
	const signature = (own?.html ?? box?.html ?? '').trim()
	return signature ? `${html}<div class="mr-signature" style="margin-top:14px">${signature}</div>` : html
}

/** AI sends wait in the outbox like the composer's undo send, at least 10 seconds, so they can be stopped. */
const undoDelay = (user: UserRow) => Math.max(10, user.settings?.undoSeconds ?? 10)

async function mailboxes(ctx: ToolContext) {
	return (await callApi<{ mailboxes: ApiMailbox[] }>(ctx.bearer, 'GET', '/mailboxes')).mailboxes
}

async function mailboxFor(ctx: ToolContext, ref: unknown) {
	const list = await mailboxes(ctx)
	if (!list.length) throw new ToolError('This connection has no mailboxes')
	if (typeof ref === 'string' && ref.trim()) {
		const needle = ref.trim().toLowerCase()
		const hit = list.find(m => m.id === ref.trim() || m.address.toLowerCase() === needle)
		if (!hit) throw new ToolError(`No mailbox ${ref}. This connection can use: ${list.map(m => m.address).join(', ')}`)
		return hit
	}
	if (list.length === 1) return list[0]!
	throw new ToolError(
		`Say which mailbox to use (from). This connection can use: ${list.map(m => m.address).join(', ')}`,
	)
}

const message = async (ctx: ToolContext, id: unknown) =>
	(await callApi<{ message: ApiMessage }>(ctx.bearer, 'GET', `/messages/${encodeURIComponent(String(id))}`)).message

// --- Tools ---------------------------------------------------------------------------------------

const VIEWS = ['inbox', 'unread', 'starred', 'snoozed', 'sent', 'archive', 'junk', 'trash', 'all']

export const TOOLS: Tool[] = [
	{
		name: 'list_mailboxes',
		title: 'List mailboxes',
		description: 'The mailboxes this connection can use: address, sender name and project.',
		needs: 'read',
		input: input({}),
		run: async ctx => ({
			mailboxes: (await mailboxes(ctx)).map(m => ({ id: m.id, address: m.address, name: m.name, project: m.project })),
		}),
	},
	{
		name: 'search_threads',
		title: 'Find conversations',
		description:
			'Lists conversations, newest first: the inbox by default, a view (unread, starred, sent...), or a search. Search matches words in the subject, sender and text. Use get_thread with a thread_id to read one.',
		needs: 'read',
		input: input({
			query: {
				type: 'string',
				maxLength: 300,
				description: 'Words to search for. Searches all mail unless a view is given.',
			},
			view: { type: 'string', enum: VIEWS, description: 'Which mail to list. Default: inbox (all when searching).' },
			mailbox: {
				type: 'string',
				maxLength: 320,
				description: 'Only this mailbox (its address). Default: every mailbox.',
			},
			limit: { type: 'integer', minimum: 1, maximum: 50, description: 'How many. Default 20.' },
			cursor: { type: 'string', maxLength: 200, description: 'next_cursor from the previous page.' },
		}),
		run: async (ctx, a) => {
			const boxes = await mailboxes(ctx)
			const qs = new URLSearchParams({
				view: String(a.view ?? (a.query ? 'all' : 'inbox')),
				limit: String(a.limit ?? 20),
			})
			if (a.query) qs.set('q', String(a.query))
			if (a.cursor) qs.set('cursor', String(a.cursor))
			if (a.mailbox) qs.set('mailboxId', (await mailboxFor(ctx, a.mailbox)).id)
			const page = await callApi<{ threads: ThreadRow[]; next: string | null }>(ctx.bearer, 'GET', `/threads?${qs}`)
			return {
				threads: page.threads.map(t => ({
					thread_id: t.threadId,
					mailbox: boxes.find(b => b.id === t.mailboxId)?.address,
					subject: t.subject,
					from: fmt(t.from),
					date: t.date,
					snippet: t.snippet,
					messages: t.count,
					unread: t.unread,
					starred: t.starred,
					has_attachments: t.hasAttachments,
					...(t.snoozedUntil ? { snoozed_until: t.snoozedUntil } : {}),
				})),
				...(page.next ? { next_cursor: page.next } : {}),
			}
		},
	},
	{
		name: 'get_thread',
		title: 'Read a conversation',
		description:
			'Every message in a conversation, oldest first, with sender, recipients, date, the text and attachment names. Long messages are cut. Reading does not mark anything read.',
		needs: 'read',
		input: input({ thread_id: { type: 'string', maxLength: 200, description: 'From search_threads.' } }, ['thread_id']),
		run: async (ctx, a) => {
			const thread = await callApi<{ subject: string; messages: Message[] }>(
				ctx.bearer,
				'GET',
				`/threads/${encodeURIComponent(String(a.thread_id))}`,
			)
			let budget = 60_000
			return {
				thread_id: a.thread_id,
				subject: thread.subject,
				messages: thread.messages.map(m => {
					let text = (m.text || (m.html ? htmlToText(m.html) : '')).trim()
					const cap = Math.max(2000, Math.min(15_000, budget))
					if (text.length > cap) text = `${text.slice(0, cap)}\n[cut: the message is longer]`
					budget -= text.length
					return {
						message_id: m.id,
						from: fmt(m.from),
						to: m.to.map(fmt),
						...(m.cc.length ? { cc: m.cc.map(fmt) } : {}),
						date: m.date,
						subject: m.subject,
						unread: !m.seen,
						starred: m.flagged,
						text,
						...(m.attachments.length
							? {
									attachments: m.attachments.map(f => ({
										filename: f.filename,
										content_type: f.contentType,
										size: f.size,
									})),
								}
							: {}),
					}
				}),
			}
		},
	},
	{
		name: 'list_contacts',
		title: 'Look up contacts',
		description: 'People you have mailed with whose name or address matches, most frequent first.',
		needs: 'read',
		input: input({ query: { type: 'string', maxLength: 200, description: 'Part of a name or address.' } }, ['query']),
		run: async (ctx, a) =>
			callApi<{ contacts: { name: string; address: string }[] }>(
				ctx.bearer,
				'GET',
				`/contacts?q=${encodeURIComponent(String(a.query))}`,
			),
	},
	{
		name: 'update_threads',
		title: 'Organize conversations',
		description:
			'Marks conversations read or unread, stars them, archives them, moves them back to the inbox, to trash or to spam.',
		needs: 'organize',
		input: input(
			{
				thread_ids: { type: 'array', items: { type: 'string' }, maxItems: 50, description: 'From search_threads.' },
				action: {
					type: 'string',
					enum: ['read', 'unread', 'star', 'unstar', 'archive', 'inbox', 'trash', 'spam', 'notspam'],
					description: 'What to do with them.',
				},
			},
			['thread_ids', 'action'],
		),
		annotations: { destructiveHint: true, idempotentHint: true },
		run: async (ctx, a) => {
			const ids = a.thread_ids as string[]
			if (!ids.length) throw new ToolError('thread_ids is empty')
			await callApi(ctx.bearer, 'POST', '/threads/actions', { threadIds: ids, action: a.action })
			return { done: true, action: a.action, conversations: ids.length }
		},
	},
	{
		name: 'create_draft',
		title: 'Write a draft',
		description:
			"Saves a draft in Mailroom's Drafts for the person to review and send. Nothing is sent. For a reply draft, give reply_to_message_id (from get_thread); recipients and subject then default to the reply's.",
		needs: 'draft',
		input: input(
			{
				body: {
					type: 'string',
					maxLength: 100_000,
					description: 'The message as plain text. A blank line starts a new paragraph.',
				},
				to: recipients('Recipients.'),
				cc: recipients('Cc.'),
				bcc: recipients('Bcc.'),
				subject: { type: 'string', maxLength: 1000, description: 'Subject.' },
				from: {
					type: 'string',
					maxLength: 320,
					description: 'Mailbox address to send from. Needed when the connection has more than one.',
				},
				reply_to_message_id: { type: 'string', maxLength: 200, description: 'The message this answers.' },
			},
			['body'],
		),
		run: async (ctx, a) => {
			let mailboxId: string
			let to: Address[] = []
			let subject = (a.subject as string | undefined) ?? ''
			let replyToMessageId: string | null = null
			if (a.reply_to_message_id) {
				const m = await message(ctx, a.reply_to_message_id)
				mailboxId = m.mailboxId
				replyToMessageId = m.id
				to = m.replyTo.length ? m.replyTo : [m.from]
				if (!subject) subject = /^re:/i.test(m.subject) ? m.subject : `Re: ${m.subject}`
			} else mailboxId = (await mailboxFor(ctx, a.from)).id
			if (a.to) to = addresses(a.to as AddressInput)
			const id = newId()
			await callApi(ctx.bearer, 'PUT', `/drafts/${id}`, {
				payload: {
					mailboxId,
					to,
					cc: addresses(a.cc as AddressInput),
					bcc: addresses(a.bcc as AddressInput),
					subject,
					html: textToHtml(String(a.body)),
					replyToMessageId,
				},
			})
			return {
				draft_id: id,
				to: to.map(fmt),
				subject,
				open_in_mailroom: `${ctx.origin}/mail?view=drafts`,
				note: 'Saved in Drafts in Mailroom. Nothing was sent.',
			}
		},
	},
	{
		name: 'send_email',
		title: 'Send an email',
		description:
			"Sends a new email with the person's signature. It waits in the outbox for the person's undo time (at least 10 seconds) before it goes out; cancel_send stops it until then. Use reply to answer a message.",
		needs: 'send',
		input: input(
			{
				to: recipients('Recipients.'),
				subject: { type: 'string', maxLength: 1000, description: 'Subject.' },
				body: {
					type: 'string',
					maxLength: 100_000,
					description: 'The message as plain text. A blank line starts a new paragraph.',
				},
				cc: recipients('Cc.'),
				bcc: recipients('Bcc.'),
				from: {
					type: 'string',
					maxLength: 320,
					description: 'Mailbox address to send from. Needed when the connection has more than one.',
				},
				include_signature: { type: 'boolean', description: "Add the person's signature. Default true." },
			},
			['to', 'subject', 'body'],
		),
		annotations: { openWorldHint: true },
		run: async (ctx, a) => {
			const mailbox = await mailboxFor(ctx, a.from)
			const delay = undoDelay(ctx.user)
			const html = await withSignature(
				textToHtml(String(a.body)),
				ctx.user.id,
				mailbox.id,
				a.include_signature !== false,
			)
			const { send } = await callApi<{ send: ApiSend }>(ctx.bearer, 'POST', '/messages', {
				from: mailbox.id,
				to: a.to,
				cc: a.cc,
				bcc: a.bcc,
				subject: a.subject,
				html,
				sendAt: new Date(Date.now() + delay * 1000).toISOString(),
			})
			return {
				outbox_id: send.id,
				status: send.status,
				sends_at: send.sendAt,
				from: mailbox.address,
				to: send.to.map(fmt),
				note: `Goes out in ${delay} seconds. cancel_send with this outbox_id stops it; until then it's also under Scheduled in Mailroom.`,
			}
		},
	},
	{
		name: 'reply',
		title: 'Reply to a message',
		description:
			"Replies to a message (from get_thread) in its conversation, from the mailbox it came to, with the person's signature. It waits in the outbox like send_email; cancel_send stops it.",
		needs: 'send',
		input: input(
			{
				message_id: { type: 'string', maxLength: 200, description: 'The message to answer, from get_thread.' },
				body: {
					type: 'string',
					maxLength: 100_000,
					description: 'The reply as plain text. A blank line starts a new paragraph.',
				},
				reply_all: { type: 'boolean', description: 'Also send to everyone else on the message. Default false.' },
				include_signature: { type: 'boolean', description: "Add the person's signature. Default true." },
			},
			['message_id', 'body'],
		),
		annotations: { openWorldHint: true },
		run: async (ctx, a) => {
			const m = await message(ctx, a.message_id)
			const delay = undoDelay(ctx.user)
			const html = await withSignature(
				textToHtml(String(a.body)),
				ctx.user.id,
				m.mailboxId,
				a.include_signature !== false,
			)
			const { send } = await callApi<{ send: ApiSend }>(
				ctx.bearer,
				'POST',
				`/messages/${encodeURIComponent(m.id)}/reply`,
				{
					replyAll: a.reply_all === true,
					html,
					sendAt: new Date(Date.now() + delay * 1000).toISOString(),
				},
			)
			return {
				outbox_id: send.id,
				status: send.status,
				sends_at: send.sendAt,
				to: send.to.map(fmt),
				subject: send.subject,
				note: `Goes out in ${delay} seconds. cancel_send with this outbox_id stops it.`,
			}
		},
	},
	{
		name: 'cancel_send',
		title: 'Stop a send',
		description: 'Stops an email from send_email or reply that has not gone out yet.',
		needs: 'send',
		input: input({ outbox_id: { type: 'string', maxLength: 100, description: 'From send_email or reply.' } }, [
			'outbox_id',
		]),
		annotations: { idempotentHint: true },
		run: async (ctx, a) => {
			await callApi(ctx.bearer, 'POST', `/outbox/${encodeURIComponent(String(a.outbox_id))}/cancel`)
			return { cancelled: true, outbox_id: a.outbox_id }
		},
	},
]
