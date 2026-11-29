import {
	Bot,
	Code,
	FileText,
	FolderTree,
	KeyRound,
	type LucideIcon,
	ShieldCheck,
	Undo2,
	Users,
	Zap,
} from 'lucide-react'
import { SectionHeading } from './section-heading'

interface Feature {
	key: string
	title: string
	body: string
	icon: LucideIcon
}

const features: Feature[] = [
	{
		key: 'push',
		title: 'New mail in seconds',
		body: 'Every inbox stays connected over IMAP IDLE, so new mail shows up as it arrives. No polling every few minutes.',
		icon: Zap,
	},
	{
		key: 'projects',
		title: 'Projects, not just accounts',
		body: 'One project per brand or client, with its domains and mailboxes. Read everything at once, one project, or one mailbox.',
		icon: FolderTree,
	},
	{
		key: 'access',
		title: 'Access per mailbox',
		body: 'Owner, admins and members. Give someone a whole project or only the two mailboxes they answer.',
		icon: Users,
	},
	{
		key: 'compose',
		title: 'Undo, schedule, snooze',
		body: 'Undo send for a few seconds, send later at a set time, snooze a thread until it matters again.',
		icon: Undo2,
	},
	{
		key: 'templates',
		title: 'Saved replies and signatures',
		body: 'Templates for yourself or shared with a project. A signature per mailbox, with a logo, and your own override.',
		icon: FileText,
	},
	{
		key: 'domains',
		title: 'Domain health',
		body: 'MX, SPF, DKIM, DMARC, reverse DNS and blocklists for every domain, with the exact records to add.',
		icon: ShieldCheck,
	},
	{
		key: '2fa',
		title: 'Two-factor for everyone',
		body: 'Every account needs a passkey or an authenticator app. Recovery codes, and admins can reset a person.',
		icon: KeyRound,
	},
	{
		key: 'api',
		title: 'An API for your apps',
		body: 'Scoped tokens, webhooks, live events and the mailroom-sdk package. Your apps send through Mailroom, not raw SMTP.',
		icon: Code,
	},
	{
		key: 'mcp',
		title: 'Connect your AI apps',
		body: 'Claude, ChatGPT, Cursor and other MCP clients can read, sort, draft and send, with the access you choose.',
		icon: Bot,
	},
]

export function Features() {
	return (
		<section
			aria-labelledby="features-title"
			className="relative mx-auto flex max-w-[1200px] flex-col gap-11 px-6 pt-2 pb-26"
		>
			<SectionHeading id="features-title" eyebrow="Features" title="A mail client built for many mailboxes.">
				Run support, billing and sales for several brands without switching accounts or sharing passwords.
			</SectionHeading>
			<ul className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-4">
				{features.map(({ key, title, body, icon: FeatureIcon }) => (
					<li key={key} className="lift flex flex-col gap-3 rounded-xl bg-surface p-6">
						<div className="mb-1 flex items-center gap-2.5">
							<span
								aria-hidden
								className="flex size-8.5 items-center justify-center rounded-lg bg-accent/16 text-accent-icon"
							>
								<FeatureIcon size={17} strokeWidth={1.8} />
							</span>
							<span className="ml-auto font-mono text-xs text-ink-muted">{key}</span>
						</div>
						<h3 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">{title}</h3>
						<p className="text-[14.5px] leading-[1.6] text-ink-card">{body}</p>
					</li>
				))}
			</ul>
		</section>
	)
}
