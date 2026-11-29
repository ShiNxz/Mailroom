import {
	Archive,
	Clock,
	FileText,
	FolderInput,
	Forward,
	Globe,
	Inbox,
	MailOpen,
	Moon,
	Paperclip,
	RefreshCw,
	Reply,
	ReplyAll,
	Search,
	Send,
	ShieldAlert,
	SquarePen,
	Star,
	Trash2,
	Users,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { LogoMark } from '../logo'
import { Avatar, MockButton, MockSectionTitle, ProjectDot } from './ui'

/*
 * The app's mail screen with demo data: the sidebar (apps/web/components/Sidebar.tsx), the thread list
 * (components/mail/ThreadList.tsx) and an open conversation (components/mail/ThreadView.tsx), laid out at
 * 1280 x 800 like the app on a laptop. Every name, address and message here is made up.
 */

export const projects = [
	{ name: 'Northwind', color: 'oklch(0.62 0.19 268)', unread: 7, mailboxes: ['hello', 'billing', 'press'] },
	{ name: 'Kestrel Studio', color: 'oklch(0.75 0.15 70)', unread: 3, mailboxes: [] },
	{ name: 'Juniper Goods', color: 'oklch(0.68 0.15 155)', unread: 2, mailboxes: [] },
	{ name: 'Personal', color: 'oklch(0.65 0.17 330)', unread: 0, mailboxes: [] },
]

interface Thread {
	from: string
	count?: number
	subject: string
	snippet: string
	date: string
	unread?: boolean
	starred?: boolean
	attachment?: boolean
	project: number
	domain: string
	selected?: boolean
}

const threads: Thread[] = [
	{
		from: 'Dana Whitfield',
		subject: 'Q4 invoice for the rebrand',
		snippet: 'Hi! Attached is the invoice for October and November, as agreed.',
		date: '10:42',
		unread: true,
		attachment: true,
		project: 1,
		domain: 'kestrel.studio',
	},
	{
		from: 'Omar Haddad',
		count: 3,
		subject: 'Re: Launch checklist',
		snippet: 'Looks good. I moved the DNS change to Thursday so support is around.',
		date: '09:15',
		starred: true,
		project: 0,
		domain: 'northwind.co',
		selected: true,
	},
	{
		from: 'Priya Raman',
		subject: 'Wholesale order #1043',
		snippet: 'We would like to order 40 units of the walnut board for the spring.',
		date: '08:51',
		unread: true,
		project: 2,
		domain: 'juniper.shop',
	},
	{
		from: 'Lena Fischer',
		subject: 'Photos from the shoot',
		snippet: 'Here is the full set, 48 photos. The edited ones are in the folder.',
		date: 'Yesterday',
		attachment: true,
		project: 1,
		domain: 'kestrel.studio',
	},
	{
		from: 'Marco Bellini',
		subject: 'Can we move our call?',
		snippet: 'Something came up on Friday. Would Monday at 11 work for you?',
		date: 'Yesterday',
		unread: true,
		project: 0,
		domain: 'northwind.co',
	},
	{
		from: 'Hannah Cho',
		count: 2,
		subject: 'Contract for the spring campaign',
		snippet: 'Signed and attached. Looking forward to starting in March.',
		date: 'Wed',
		starred: true,
		attachment: true,
		project: 0,
		domain: 'northwind.co',
	},
	{
		from: 'Sam Okafor',
		subject: 'Return request',
		snippet: 'The lamp arrived with a cracked shade. Could you send a new one?',
		date: 'Tue',
		project: 2,
		domain: 'juniper.shop',
	},
]

function NavRow({ icon, label, count, active }: { icon: ReactNode; label: string; count?: number; active?: boolean }) {
	return (
		<div
			className={`flex h-8 items-center gap-2 rounded-lg px-2 text-sm [&_svg]:size-4 [&_svg]:shrink-0 ${
				active ? 'bg-m-accent/12 text-m-fg' : 'text-m-fg/90'
			}`}
		>
			<span className={active ? 'text-m-accent' : 'text-m-muted'}>{icon}</span>
			<span className="min-w-0 flex-1 truncate">{label}</span>
			{count ? <span className={`text-xs ${active ? 'text-m-fg' : 'text-m-muted'}`}>{count}</span> : null}
		</div>
	)
}

export function MockSidebar() {
	return (
		<div className="flex h-full flex-col border-r border-m-line bg-m-bg text-m-fg">
			<div className="flex h-14 shrink-0 items-center gap-2 px-4">
				<span className="flex size-7 items-center justify-center [&_svg]:size-7">
					<LogoMark />
				</span>
				<span className="flex-1 font-semibold tracking-tight">Mailroom</span>
				<Moon className="size-4 text-m-muted" />
			</div>
			<div className="px-3 pb-2">
				<MockButton tone="accent" className="w-full">
					<SquarePen /> Compose
				</MockButton>
			</div>
			<div className="min-h-0 flex-1 px-2">
				<NavRow icon={<Inbox />} label="Inbox" count={12} active />
				<NavRow icon={<Star />} label="Starred" />
				<NavRow icon={<Clock />} label="Snoozed" />
				<NavRow icon={<Send className="-rotate-12" />} label="Scheduled" count={2} />
				<NavRow icon={<FileText />} label="Drafts" count={1} />
				<NavRow icon={<Send />} label="Sent" />
				<NavRow icon={<Archive />} label="Archive" />
				<NavRow icon={<ShieldAlert />} label="Spam" />
				<NavRow icon={<Trash2 />} label="Trash" />
				<MockSectionTitle>Projects</MockSectionTitle>
				{projects.map((project, index) => (
					<div key={project.name}>
						<NavRow
							icon={<ProjectDot color={project.color} />}
							label={project.name}
							count={project.unread || undefined}
						/>
						{index === 0
							? project.mailboxes.map(box => (
									<div key={box} className="flex h-7 items-center gap-2 pl-8 text-sm text-m-fg/85">
										<span className="truncate">
											{box}
											<span className="text-m-muted">@northwind.co</span>
										</span>
									</div>
								))
							: null}
					</div>
				))}
				<MockSectionTitle>Admin</MockSectionTitle>
				<NavRow icon={<Globe />} label="Projects & domains" />
				<NavRow icon={<Users />} label="People" />
			</div>
			<div className="flex shrink-0 items-center gap-2 border-t border-m-line p-3">
				<Avatar name="Alex Moreno" className="size-6 text-[0.6em]" />
				<span className="truncate text-sm">Alex Moreno</span>
			</div>
		</div>
	)
}

function ThreadRow({ thread }: { thread: Thread }) {
	const project = projects[thread.project]
	return (
		<div
			className={`flex gap-3 border-b border-m-line px-4 py-3 ${thread.selected ? 'bg-m-accent/10' : 'bg-transparent'}`}
		>
			<Avatar name={thread.from} />
			<div className="min-w-0 flex-1">
				<div className="flex items-center gap-2">
					<span className={`min-w-0 flex-1 truncate leading-5 ${thread.unread ? 'font-semibold' : ''}`}>
						{thread.from}
						{thread.count ? <span className="ml-1.5 text-xs font-normal text-m-muted">{thread.count}</span> : null}
					</span>
					<span className={`shrink-0 text-xs ${thread.unread ? 'font-semibold text-m-fg' : 'text-m-muted'}`}>
						{thread.date}
					</span>
					<span className={`size-2 shrink-0 rounded-full ${thread.unread ? 'bg-m-accent' : 'bg-transparent'}`} />
				</div>
				<div className={`truncate text-sm leading-5 ${thread.unread ? 'font-medium' : 'text-m-muted'}`}>
					{thread.subject}
				</div>
				<div className="flex items-center gap-1.5">
					<span className="min-w-0 flex-1 truncate text-sm leading-5 text-m-muted">{thread.snippet}</span>
					{thread.attachment ? <Paperclip className="size-3.5 shrink-0 text-m-muted" /> : null}
					<span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-m-default px-1.5 text-xs text-m-muted">
						<span className="size-1.5 rounded-full" style={{ background: project?.color }} />
						{thread.domain}
					</span>
					<Star className={`size-4 shrink-0 ${thread.starred ? 'fill-m-warning text-m-warning' : 'text-m-muted/60'}`} />
				</div>
			</div>
		</div>
	)
}

export function MockThreadList() {
	return (
		<div className="flex h-full flex-col border-r border-m-line bg-m-bg text-m-fg">
			<div className="flex h-14 shrink-0 items-center gap-2 border-b border-m-line px-4">
				<div className="min-w-0 flex-1">
					<div className="font-semibold">Inbox</div>
					<div className="text-xs text-m-muted">All projects</div>
				</div>
				<RefreshCw className="size-4 text-m-muted" />
			</div>
			<div className="border-b border-m-line px-3 py-2">
				<div className="flex h-9 items-center gap-2 rounded-xl border border-m-line bg-m-field px-3 text-sm text-m-muted">
					<Search className="size-4" />
					Search all mail ( / )
				</div>
			</div>
			<div className="min-h-0 flex-1 overflow-hidden">
				{threads.map(thread => (
					<ThreadRow key={thread.subject} thread={thread} />
				))}
			</div>
		</div>
	)
}

const collapsed = [
	{ from: 'Omar Haddad', snippet: 'Here is the list for launch day. Shout if I missed anything.', date: 'Mon' },
	{ from: 'Alex Moreno', snippet: 'Thanks. Two things: the status page and the welcome email.', date: 'Mon' },
]

export function MockReader() {
	return (
		<div className="flex h-full flex-col bg-m-bg text-m-fg">
			<div className="flex h-14 shrink-0 items-center gap-1 border-b border-m-line px-3 text-m-muted [&_svg]:size-4">
				<span className="p-2">
					<Archive />
				</span>
				<span className="p-2">
					<Trash2 />
				</span>
				<span className="mx-1 h-5 w-px bg-m-line" />
				<span className="p-2">
					<MailOpen />
				</span>
				<span className="p-2">
					<Clock />
				</span>
				<span className="p-2">
					<FolderInput />
				</span>
				<span className="flex-1" />
				<span className="p-2">
					<Star className="fill-m-warning text-m-warning" />
				</span>
			</div>
			<div className="min-h-0 flex-1 overflow-hidden px-6 py-5">
				<div className="mb-2 text-xl font-semibold">Re: Launch checklist</div>
				<div className="flex flex-col divide-y divide-m-line">
					{collapsed.map(message => (
						<div key={message.snippet} className="flex items-center gap-3 py-3">
							<Avatar name={message.from} className="size-8 text-xs" />
							<span className="w-36 shrink-0 truncate text-sm">{message.from}</span>
							<span className="min-w-0 flex-1 truncate text-sm text-m-muted">{message.snippet}</span>
							<span className="shrink-0 text-xs text-m-muted">{message.date}</span>
						</div>
					))}
					<div className="py-5">
						<div className="flex items-start gap-3">
							<Avatar name="Omar Haddad" className="size-8 text-xs" />
							<div className="min-w-0 flex-1">
								<div className="text-sm font-medium">Omar Haddad</div>
								<div className="text-xs text-m-muted">to me, hello@northwind.co</div>
							</div>
							<span className="text-xs text-m-muted">09:15</span>
						</div>
						<div className="mt-4 flex flex-col gap-3 pl-11 text-sm leading-6">
							<p>Hi Alex,</p>
							<p>
								Looks good. I moved the DNS change to Thursday so support is around if anything breaks, and the status
								page is ready to go.
							</p>
							<p>The welcome email is in Drafts under Northwind. Can you take a last look before it goes out?</p>
							<p>Omar</p>
						</div>
					</div>
				</div>
				<div className="mt-2 flex gap-2 pl-11">
					<MockButton>
						<Reply /> Reply
					</MockButton>
					<MockButton>
						<ReplyAll /> Reply all
					</MockButton>
					<MockButton>
						<Forward /> Forward
					</MockButton>
				</div>
			</div>
		</div>
	)
}
