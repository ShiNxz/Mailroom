import { Archive, FilePen, type LucideIcon, Search, Send, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { mcpExampleUrl, mcpPath } from '@/lib/site'
import { CopyField } from './copy-field'
import { LogoMark } from './logo'
import { MockButton, MockCheckbox, MockRadio } from './mock/ui'
import { Shot } from './shot'

const clients = ['Claude', 'ChatGPT', 'Cursor', 'VS Code', 'Claude Code', 'Codex', 'Gemini CLI', 'Windsurf']

const steps: { title: string; body: string }[] = [
	{
		title: 'Paste one URL',
		body: `Add Mailroom as a connector or MCP server in your AI app: your Mailroom's address with ${mcpPath} at the end. Apps that support it add it in one click.`,
	},
	{
		title: 'Sign in and approve',
		body: 'The app sends you to Mailroom. Sign in as usual, with your passkey or code, then choose what the app may do and which mailboxes it sees.',
	},
	{
		title: 'Ask',
		body: 'Find, summarize, sort and answer mail in plain words. The app only reaches the mailboxes you picked, and never more than you can see yourself.',
	},
]

const abilities: { title: string; body: string; icon: LucideIcon }[] = [
	{ title: 'Search and read', body: 'Search across mailboxes and read whole threads.', icon: Search },
	{ title: 'Organize', body: 'Mark read, star and archive.', icon: Archive },
	{ title: 'Write drafts', body: 'Drafts wait in Drafts for you to check and send.', icon: FilePen },
	{
		title: 'Send and reply',
		body: 'Sends go through the outbox with your undo delay, like your own.',
		icon: Send,
	},
]

const levels = [
	{ label: 'Read only', hint: 'Search and read threads' },
	{ label: 'Read and write drafts', hint: 'Drafts you send yourself' },
	{ label: 'Read and send', hint: 'Sends and replies for you' },
]

function ConsentScreen() {
	return (
		<div className="flex justify-center bg-m-bg px-4 py-8 sm:px-8">
			<div className="w-full max-w-[440px] rounded-2xl border border-m-line bg-m-surface p-6 shadow-sm">
				<div className="flex items-center gap-3">
					<span className="[&_svg]:size-9">
						<LogoMark />
					</span>
					<span className="text-m-muted">···</span>
					<span className="flex size-9 items-center justify-center rounded-lg bg-m-default text-m-fg">
						<Sparkles className="size-4.5" />
					</span>
				</div>
				<div className="mt-4 text-lg font-semibold">Claude wants to use your mail</div>
				<div className="text-sm text-m-muted">Signed in as alex@northwind.co</div>

				<div className="mt-5 text-sm font-medium">Access</div>
				<div className="mt-2 flex flex-col gap-1.5">
					{levels.map((level, index) => (
						<div
							key={level.label}
							className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
								index === 1 ? 'border-m-accent/50 bg-m-accent/8' : 'border-m-line'
							}`}
						>
							<MockRadio on={index === 1} />
							<span className="min-w-0 flex-1">
								<span className="block text-sm font-medium">{level.label}</span>
								<span className="block text-xs text-m-muted">{level.hint}</span>
							</span>
						</div>
					))}
				</div>

				<div className="mt-5 text-sm font-medium">Mailboxes</div>
				<div className="mt-2 flex flex-col gap-2 text-sm">
					{[
						['hello@northwind.co', true],
						['billing@northwind.co', true],
						['press@northwind.co', false],
						['orders@juniper.shop', true],
					].map(([address, on]) => (
						<div key={String(address)} className="flex items-center gap-2.5">
							<MockCheckbox on={Boolean(on)} />
							{address}
						</div>
					))}
				</div>

				<div className="mt-6 flex justify-end gap-2">
					<MockButton tone="ghost">Cancel</MockButton>
					<MockButton tone="accent">Approve</MockButton>
				</div>
			</div>
		</div>
	)
}

function ChatLine({ children }: { children: ReactNode }) {
	return (
		<div className="flex items-center gap-2 text-xs text-ink-muted">
			<span className="flex size-4.5 items-center justify-center rounded bg-accent/16 [&_svg]:size-2.5">
				<LogoMark size={10} />
			</span>
			{children}
		</div>
	)
}

/** A made-up exchange in a generic chat window: the user's ask, the Mailroom tools it used, the answer. */
function ChatScreen() {
	return (
		<div
			role="img"
			aria-label="A chat with an AI assistant: asked for unanswered Northwind mail from this week, it searched and read four threads in Mailroom, saved two drafts, and summarized them"
			data-nosnippet
			className="lift flex flex-col gap-4 rounded-2xl bg-surface p-5 sm:p-6"
		>
			<div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-[14.5px] leading-[1.55] text-on-accent">
				Anything from Northwind clients this week that I haven&apos;t answered? Draft replies, don&apos;t send.
			</div>
			<div className="flex flex-col gap-1.5">
				<ChatLine>Searched Northwind: 4 threads without a reply</ChatLine>
				<ChatLine>Read 4 threads</ChatLine>
				<ChatLine>Saved 2 drafts in hello@northwind.co</ChatLine>
			</div>
			<div className="max-w-[92%] text-[14.5px] leading-[1.6] text-ink-body">
				Two need an answer. Marco asked to move Friday&apos;s call, so I drafted a reply offering Monday at 11. Hannah
				sent the signed contract; the draft thanks her and confirms the March start. The other two are receipts. Both
				drafts are in Drafts for you to check.
			</div>
		</div>
	)
}

const connected = [
	{ app: 'Claude', access: 'Read and send', boxes: '4 mailboxes', used: 'Used 5 minutes ago' },
	{ app: 'Cursor', access: 'Read only', boxes: 'All mailboxes', used: 'Used yesterday' },
	{ app: 'ChatGPT', access: 'Read and write drafts', boxes: '2 mailboxes', used: 'Used Nov 20' },
]

function ConnectedScreen() {
	return (
		<div className="flex flex-col gap-3 p-5">
			<span className="text-lg font-semibold">Connected apps</span>
			<div className="rounded-2xl border border-m-line bg-m-surface">
				{connected.map(row => (
					<div key={row.app} className="flex items-center gap-3 border-b border-m-line px-4 py-3 last:border-0">
						<span className="flex size-8.5 shrink-0 items-center justify-center rounded-lg bg-m-default">
							<Sparkles className="size-4 text-m-muted" />
						</span>
						<div className="min-w-0 flex-1">
							<div className="text-sm font-medium">{row.app}</div>
							<div className="truncate text-xs text-m-muted">
								{row.access} · {row.boxes} · {row.used}
							</div>
						</div>
						<MockButton tone="danger" className="h-8 px-3">
							Disconnect
						</MockButton>
					</div>
				))}
			</div>
		</div>
	)
}

/** MCP: connecting AI apps. The URL, how connecting works, the consent screen, what it can do, and Settings. */
export function McpSection() {
	return (
		<section
			id="mcp"
			aria-labelledby="mcp-title"
			className="relative scroll-mt-8 bg-[radial-gradient(900px_420px_at_50%_0%,var(--color-block-wash),transparent_70%)] pt-24 pb-28"
		>
			<div className="mx-auto flex max-w-[1200px] flex-col gap-16 px-6">
				<div className="rise mx-auto flex w-full max-w-[780px] flex-col items-center gap-4 text-center">
					<span className="inline-flex items-center gap-2 text-[13.5px] font-medium text-accent-bright">
						<Sparkles size={15} aria-hidden />
						AI apps over MCP
					</span>
					<h2
						id="mcp-title"
						className="text-[clamp(34px,4.6vw,54px)] leading-[1.05] font-semibold tracking-[-0.04em] text-balance text-ink"
					>
						Let your AI assistant work your inbox.
					</h2>
					<p className="text-[17px] leading-[1.55] text-ink-soft">
						Mailroom is an MCP server. Connect Claude, ChatGPT, Cursor or any other MCP app with one URL, decide what it
						may do and which mailboxes it sees, and take it back whenever you like.
					</p>
					<div className="mt-3 flex w-full justify-center">
						<CopyField value={mcpExampleUrl} label="Copy the example MCP address" />
					</div>
					<p className="text-[13.5px] text-ink-muted">
						Use your own Mailroom&apos;s address in place of mail.example.com.
					</p>
					<ul aria-label="Works with" className="mt-3 flex flex-wrap justify-center gap-2">
						{clients.map(client => (
							<li key={client} className="lift rounded-lg bg-surface px-3 py-1.5 text-[14px] text-ink-body">
								{client}
							</li>
						))}
					</ul>
				</div>

				<div className="grid gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center">
					<ol className="flex flex-col gap-7">
						{steps.map((step, index) => (
							<li key={step.title} className="rise flex gap-4">
								<span
									aria-hidden
									className="flex size-8.5 shrink-0 items-center justify-center rounded-lg bg-accent/16 font-mono text-[14px] font-semibold text-accent-icon"
								>
									{index + 1}
								</span>
								<div className="flex min-w-0 flex-col gap-1.5">
									<h3 className="text-[17px] font-semibold text-ink">{step.title}</h3>
									<p className="text-[14.5px] leading-[1.6] text-ink-card">{step.body}</p>
								</div>
							</li>
						))}
					</ol>
					<Shot
						label="Mailroom's consent screen: Claude asks to use your mail, with Read only, Read and write drafts and Read and send as the access, three of four mailboxes ticked, and Cancel or Approve"
						className="rise"
					>
						<ConsentScreen />
					</Shot>
				</div>

				<div className="grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center">
					<div className="rise min-w-0 lg:order-2">
						<h3 className="text-[clamp(22px,2.4vw,28px)] leading-[1.15] font-semibold tracking-[-0.025em] text-ink">
							What it can do
						</h3>
						<p className="mt-3 text-[16px] leading-[1.6] text-ink-soft">
							The access you pick decides which of these the app gets. Every change it makes is yours to see in
							Mailroom, like any other.
						</p>
						<ul className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2">
							{abilities.map(({ title, body, icon: AbilityIcon }) => (
								<li key={title} className="flex gap-3">
									<span
										aria-hidden
										className="flex size-8.5 shrink-0 items-center justify-center rounded-lg bg-accent/16 text-accent-icon"
									>
										<AbilityIcon size={17} strokeWidth={1.8} />
									</span>
									<div className="flex min-w-0 flex-col gap-1">
										<h4 className="text-[15px] font-semibold text-ink">{title}</h4>
										<p className="text-[14px] leading-[1.55] text-ink-card">{body}</p>
									</div>
								</li>
							))}
						</ul>
					</div>
					<div className="rise min-w-0 lg:order-1">
						<ChatScreen />
					</div>
				</div>

				<div className="rise lift flex flex-col gap-6 overflow-hidden rounded-2xl bg-surface p-5 sm:p-6 lg:flex-row lg:items-center lg:gap-10">
					<div className="flex flex-col gap-2 lg:max-w-[420px]">
						<h3 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">Every connection in Settings</h3>
						<p className="text-[14.5px] leading-[1.6] text-ink-card">
							Each app you connect is listed with its access, its mailboxes and when it was last used. Disconnect it and
							it loses access at once, without touching your other apps or your API tokens.
						</p>
					</div>
					<Shot
						label="Settings, Connected apps: Claude with read and send on four mailboxes, Cursor read only on all mailboxes, ChatGPT read and write drafts on two, each with a Disconnect button"
						className="min-w-0 flex-1"
					>
						<ConnectedScreen />
					</Shot>
				</div>
			</div>
		</section>
	)
}
