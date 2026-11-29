import {
	AlarmClock,
	Bold,
	ChevronDown,
	Clock,
	FileText,
	ImageIcon,
	Italic,
	Link2,
	List,
	Paperclip,
	Send,
	X,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { ProjectDot } from './mock/ui'
import { SectionHeading } from './section-heading'
import { CellShot, Chips } from './shot'

function CellText({ title, children }: { title: string; children: ReactNode }) {
	return (
		<div className="flex flex-col gap-2 p-5 pb-6 sm:p-6 sm:pb-6">
			<h3 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">{title}</h3>
			<p className="text-[14.5px] leading-[1.6] text-ink-card">{children}</p>
		</div>
	)
}

/** A dropdown as the app draws it: a rounded surface with a header and rows. */
function Menu({ header, children, className = '' }: { header: string; children: ReactNode; className?: string }) {
	return (
		<div className={`rounded-2xl border border-m-line bg-m-surface p-1.5 shadow-lg ${className}`}>
			<div className="px-2.5 pt-1.5 pb-1 text-xs font-medium text-m-muted">{header}</div>
			{children}
		</div>
	)
}

function MenuRow({
	icon,
	label,
	hint,
	active,
}: {
	icon?: ReactNode
	label: ReactNode
	hint?: string
	active?: boolean
}) {
	return (
		<div
			className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm [&_svg]:size-4 [&_svg]:text-m-muted ${active ? 'bg-m-default' : ''}`}
		>
			{icon}
			<span className="min-w-0 flex-1 truncate">{label}</span>
			{hint ? <span className="pl-4 text-xs text-m-muted">{hint}</span> : null}
		</div>
	)
}

/** The composer's bottom bar: Send with its schedule arrow, then the formatting and template buttons. */
function ComposerBar() {
	return (
		<div className="flex items-center gap-1 border-t border-m-line px-3 py-2 text-m-muted [&_svg]:size-4">
			<span className="flex">
				<span className="flex h-9 items-center gap-2 rounded-l-xl bg-m-accent px-3.5 text-sm font-medium text-m-on-accent">
					<Send className="text-m-on-accent!" /> Send
				</span>
				<span className="flex h-9 w-9 items-center justify-center rounded-r-xl border-l border-m-on-accent/20 bg-m-accent">
					<ChevronDown className="text-m-on-accent!" />
				</span>
			</span>
			<span className="ml-1 p-2">
				<Paperclip />
			</span>
			<span className="p-2">
				<ImageIcon />
			</span>
			<span className="p-2">
				<FileText />
			</span>
		</div>
	)
}

function UndoScreen() {
	return (
		<div className="relative flex h-[300px] flex-col bg-m-surface">
			<div className="flex items-center gap-2 border-b border-m-line px-4 py-2.5">
				<span className="flex-1 text-sm font-medium">New message</span>
				<X className="size-4 text-m-muted" />
			</div>
			<div className="flex items-center gap-2 border-b border-m-line px-4 py-2 text-sm">
				<span className="text-m-muted">From</span>
				<ProjectDot color="oklch(0.62 0.19 268)" className="size-2 rounded-full" />
				<span>Northwind {'<hello@northwind.co>'}</span>
			</div>
			<div className="flex items-center gap-2 border-b border-m-line px-4 py-2 text-sm">
				<span className="text-m-muted">To</span>
				<span className="rounded-full bg-m-default px-2 py-0.5">Marco Bellini</span>
			</div>
			<div className="flex-1 px-4 py-3 text-sm leading-6">Monday at 11 works. I&apos;ll send the agenda on Friday.</div>
			<ComposerBar />
			<div className="absolute bottom-16 left-4 flex w-[300px] items-center gap-3 rounded-xl border border-m-line bg-m-surface px-4 py-3 text-sm shadow-xl">
				<span className="flex-1">Sending...</span>
				<span className="rounded-lg bg-m-accent px-2.5 py-1 text-xs font-medium text-m-on-accent">Undo</span>
			</div>
		</div>
	)
}

function ScheduleScreen() {
	return (
		<div className="bg-m-bg p-4 pb-0">
			<Menu header="Schedule send" className="w-[300px]">
				<MenuRow icon={<Clock />} label="This evening" hint="Thu 18:00" />
				<MenuRow icon={<Clock />} label="Tomorrow morning" hint="Fri 08:00" active />
				<MenuRow icon={<Clock />} label="Tomorrow afternoon" hint="Fri 13:00" />
				<MenuRow icon={<Clock />} label="Monday morning" hint="Mon 08:00" />
				<div className="my-1 h-px bg-m-line" />
				<MenuRow label="Pick date and time..." />
			</Menu>
		</div>
	)
}

function TemplatesScreen() {
	return (
		<div className="relative flex h-[420px] flex-col bg-m-surface">
			<div className="flex items-center gap-2 border-b border-m-line px-4 py-2 text-sm">
				<span className="text-m-muted">From</span>
				<ProjectDot color="oklch(0.68 0.15 155)" className="size-2 rounded-full" />
				<span>Juniper Goods {'<orders@juniper.shop>'}</span>
			</div>
			<div className="flex items-center gap-2 border-b border-m-line px-4 py-2 text-sm">
				<span className="text-m-muted">Subject</span>
				<span>Re: Return request</span>
			</div>
			<div className="flex items-center gap-1 border-b border-m-line px-3 py-1.5 text-m-muted [&_svg]:size-4">
				<span className="p-1.5">
					<Bold />
				</span>
				<span className="p-1.5">
					<Italic />
				</span>
				<span className="p-1.5">
					<List />
				</span>
				<span className="p-1.5">
					<Link2 />
				</span>
			</div>
			<div className="flex-1 px-4 py-3 text-sm leading-6">
				<p>Hi Sam,</p>
				<p className="mt-2">
					Sorry about the shade. A replacement is on its way today, and there is no need to send the broken one back.
				</p>
			</div>
			<ComposerBar />
			<Menu header="Templates" className="absolute bottom-14 left-[136px] w-[290px]">
				<MenuRow label="Order shipped" hint="Juniper" />
				<MenuRow label="Replacement on its way" hint="Juniper" active />
				<MenuRow label="Invoice attached" hint="Northwind" />
				<MenuRow label="Out until Monday" hint="Mine" />
			</Menu>
		</div>
	)
}

function SignatureScreen() {
	return (
		<div className="bg-m-surface px-5 pt-5 pb-6 text-sm">
			<div className="mb-3 text-xs font-medium text-m-muted">billing@northwind.co</div>
			<div className="flex items-center gap-3 border-l-2 border-m-line pl-3">
				<span
					aria-hidden
					className="flex size-11 shrink-0 items-center justify-center rounded-lg text-base font-bold text-white"
					style={{ background: 'linear-gradient(135deg, oklch(0.62 0.19 268), oklch(0.5 0.2 285))' }}
				>
					N
				</span>
				<div className="leading-5">
					<div className="font-medium">Alex Moreno</div>
					<div className="text-m-muted">Billing, Northwind</div>
					<div className="text-m-accent">northwind.co</div>
				</div>
			</div>
		</div>
	)
}

function SnoozeScreen() {
	return (
		<div className="bg-m-bg p-4 pb-0">
			<Menu header="Snooze until" className="w-[280px]">
				<MenuRow icon={<AlarmClock />} label="Later today" hint="Thu 17:00" />
				<MenuRow icon={<AlarmClock />} label="Tomorrow" hint="Fri 08:00" />
				<MenuRow icon={<AlarmClock />} label="This weekend" hint="Sat 09:00" active />
				<MenuRow icon={<AlarmClock />} label="Next week" hint="Mon 08:00" />
			</Menu>
		</div>
	)
}

/** Writing and sending as a bento: each cell a drawn piece of the composer or its menus. */
export function WritingSection() {
	return (
		<section
			id="writing"
			aria-labelledby="writing-title"
			className="mx-auto flex max-w-[1200px] scroll-mt-8 flex-col gap-11 px-6 pb-28"
		>
			<SectionHeading id="writing-title" eyebrow="Writing and sending" title="Send from any mailbox you can use.">
				Pick the mailbox in From and it goes out through that mailbox&apos;s own SMTP server, so the domain&apos;s SPF
				and DKIM stay valid and a copy lands in its Sent folder.
			</SectionHeading>

			<ul className="grid gap-4 lg:grid-cols-12">
				<li className="rise lift flex flex-col overflow-hidden rounded-2xl bg-surface lg:col-span-7">
					<CellText title="Undo send">
						Every message waits in the outbox for your undo window, 10 seconds unless you change it. Undo puts it back
						in the composer as you left it.
					</CellText>
					<CellShot
						label="The composer after pressing Send: a Sending toast with an Undo button"
						className="w-full sm:w-[600px] lg:w-[640px]"
					>
						<UndoScreen />
					</CellShot>
				</li>

				<li className="rise lift flex flex-col overflow-hidden rounded-2xl bg-surface lg:col-span-5">
					<CellText title="Send later">
						The arrow next to Send schedules it: this evening, tomorrow, Monday, or any date and time. It waits under
						Scheduled until then.
					</CellText>
					<CellShot label="The Schedule send menu with four presets and Pick date and time" className="w-[340px]">
						<ScheduleScreen />
					</CellShot>
				</li>

				<li className="rise lift flex flex-col overflow-hidden rounded-2xl bg-surface lg:col-span-7 lg:row-span-2">
					<CellText title="Saved replies">
						Templates you keep for yourself or share with a project, one click away in the composer. Answer the tenth
						return request the same way as the first.
					</CellText>
					<CellShot
						label="A reply from the Juniper Goods mailbox with the Templates menu open: four saved replies, from two projects and personal"
						className="w-full sm:w-[600px] lg:w-[640px]"
					>
						<TemplatesScreen />
					</CellShot>
				</li>

				<li className="rise lift flex flex-col overflow-hidden rounded-2xl bg-surface lg:col-span-5">
					<CellText title="Signatures with a logo">
						Each mailbox has its signature, images included, and you can set your own on top. Replies from billing@ sign
						as billing.
					</CellText>
					<CellShot
						label="A signature for billing@northwind.co with a logo, a name, a role and a link"
						className="w-[380px]"
					>
						<SignatureScreen />
					</CellShot>
				</li>

				<li className="rise lift flex flex-col overflow-hidden rounded-2xl bg-surface lg:col-span-5">
					<CellText title="Snooze">
						Hide a thread until later today, tomorrow, the weekend or next week. It comes back to the top of the inbox
						on time.
					</CellText>
					<CellShot label="The Snooze menu: later today, tomorrow, this weekend and next week" className="w-[320px]">
						<SnoozeScreen />
					</CellShot>
				</li>

				<li className="rise lift flex flex-col gap-5 rounded-2xl bg-surface p-5 sm:p-6 lg:col-span-12 lg:flex-row lg:items-center lg:gap-10">
					<div className="flex flex-col gap-2 lg:max-w-[560px]">
						<h3 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">Drafts that follow you</h3>
						<p className="text-[14.5px] leading-[1.6] text-ink-card">
							A draft saves to the server as you type, so it opens where you left it on another computer or your phone.
							Images go inside the message, sized by dragging a corner.
						</p>
					</div>
					<Chips
						items={['Rich text and inline images', 'Attachments', 'Reply, reply all, forward', 'Several drafts open']}
						className="lg:ml-auto lg:max-w-[440px] lg:justify-end"
					/>
				</li>
			</ul>
		</section>
	)
}
