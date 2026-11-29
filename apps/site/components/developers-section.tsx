import { ArrowRight, Braces, Key, type LucideIcon, Radio, RotateCcw, Shapes, Webhook } from 'lucide-react'
import type { ReactNode } from 'react'
import { links, sdkInstall } from '@/lib/site'
import { CopyField } from './copy-field'

const items: { title: string; body: string; icon: LucideIcon }[] = [
	{
		title: 'Scoped tokens',
		body: 'All your mailboxes, or only some projects or mailboxes. Read, send or both, and never more than the person who made it.',
		icon: Key,
	},
	{
		title: 'Live events',
		body: 'One connection for new, sent and failed mail. It reconnects by itself and picks up from a cursor, so nothing is missed.',
		icon: Radio,
	},
	{
		title: 'Signed webhooks',
		body: 'Every event POSTed to your URL, signed with the token’s secret. Old deliveries are refused, so a captured one can’t be replayed.',
		icon: Webhook,
	},
	{
		title: 'React email templates',
		body: 'Pass a react-email or jsx-email element and it becomes html and plain text. Images go inline by cid.',
		icon: Shapes,
	},
	{
		title: 'Safe retries',
		body: 'An idempotency key sends once however often you retry. Schedule with sendAt, or wait until the mail server took it.',
		icon: RotateCcw,
	},
	{
		title: 'Plain HTTP underneath',
		body: 'No SDK needed: a JSON API under /api with a bearer token, server-sent events or long polling.',
		icon: Braces,
	},
]

// A small static highlighter for the sample: strings, comments and keywords.
const tokenPattern = /(\/\/.*$)|('[^']*')|\b(import|from|const|await|async|new)\b|(<\/?[A-Z][A-Za-z]*|\/>)/gm

function highlight(code: string): ReactNode[] {
	const out: ReactNode[] = []
	let last = 0
	for (const match of code.matchAll(tokenPattern)) {
		const index = match.index ?? 0
		if (index > last) out.push(code.slice(last, index))
		const [text, comment, string, keyword] = match
		const tone = comment
			? 'text-ink-muted italic'
			: string
				? 'text-tone-green-fg'
				: keyword
					? 'text-accent-bright'
					: 'text-tone-amber-fg'
		out.push(
			<span key={index} className={tone}>
				{text}
			</span>,
		)
		last = index + text.length
	}
	out.push(code.slice(last))
	return out
}

const sample = `import { Mailroom } from 'mailroom-sdk'

const mail = new Mailroom() // MAILROOM_URL, MAILROOM_TOKEN
const support = mail.mailbox('support@northwind.co')

// Send through the mailbox's own server, from a React template
await support.send({
  to: 'dana@kestrel.studio',
  subject: 'Your ticket',
  react: <TicketUpdate id={1042} />,
})

// New mail as it arrives, replies in the same thread
support.on('message', async msg => {
  await msg.reply({ text: 'Thanks, we got it.' })
  await msg.markRead()
})`

/** The API and SDK: what a token can do on the left, a code sample on the right. */
export function DevelopersSection() {
	return (
		<section
			id="developers"
			aria-labelledby="developers-title"
			className="mx-auto max-w-[1200px] scroll-mt-8 px-6 pb-28"
		>
			<div className="grid gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
				<div className="flex min-w-0 flex-col gap-9">
					<div className="rise flex flex-col gap-3.5">
						<span className="text-[13.5px] font-medium text-accent-bright">API and SDK</span>
						<h2
							id="developers-title"
							className="text-[clamp(32px,4vw,44px)] leading-[1.08] font-semibold tracking-[-0.035em] text-balance text-ink"
						>
							Your apps send through Mailroom.
						</h2>
						<p className="text-[17px] leading-[1.55] text-ink-soft">
							Stop pasting SMTP passwords into every service. Make a token, and your apps send, receive and reply from
							the same mailboxes your team reads, with every message in Sent.
						</p>
					</div>
					<ul className="grid gap-x-6 gap-y-6 sm:grid-cols-2">
						{items.map(({ title, body, icon: ItemIcon }) => (
							<li key={title} className="rise flex flex-col gap-2">
								<span
									aria-hidden
									className="flex size-8.5 items-center justify-center rounded-lg bg-accent/16 text-accent-icon"
								>
									<ItemIcon size={17} strokeWidth={1.8} />
								</span>
								<h3 className="mt-1 text-[16px] font-semibold text-ink">{title}</h3>
								<p className="text-[14.5px] leading-[1.6] text-ink-card">{body}</p>
							</li>
						))}
					</ul>
				</div>
				<div className="flex min-w-0 flex-col gap-5 lg:pt-6">
					<div className="rise">
						<CopyField value={sdkInstall} prompt="$" label="Copy the install command for mailroom-sdk" />
					</div>
					<figure className="rise lift overflow-hidden rounded-2xl bg-surface">
						<figcaption className="flex items-center gap-2 border-b border-line px-5 py-3 text-[13px] text-ink-muted light:border-chip">
							<span className="size-2.5 rounded-full bg-chip" />
							<span className="size-2.5 rounded-full bg-chip" />
							<span className="size-2.5 rounded-full bg-chip" />
							<span className="ml-2 font-mono">support.tsx</span>
						</figcaption>
						<pre className="overflow-x-auto p-5 font-mono text-[13.5px] leading-[1.7] text-ink-code">
							<code>{highlight(sample)}</code>
						</pre>
					</figure>
					<div className="rise flex flex-wrap gap-x-6 gap-y-2">
						<a href={links.sdk} className="flex items-center gap-2 text-[15px] font-medium text-ink-body">
							Read the SDK guide
							<ArrowRight size={16} strokeWidth={2.2} className="text-ink-muted" aria-hidden />
						</a>
						<a href={links.npm} className="flex items-center gap-2 text-[15px] font-medium text-ink-body">
							mailroom-sdk on npm
							<ArrowRight size={16} strokeWidth={2.2} className="text-ink-muted" aria-hidden />
						</a>
					</div>
				</div>
			</div>
		</section>
	)
}
