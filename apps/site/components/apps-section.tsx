import { ArrowRight, Bell, Globe, Inbox, Laptop, type LucideIcon, Smartphone, Star } from 'lucide-react'
import { links } from '@/lib/site'
import { LogoMark } from './logo'
import { Avatar, ProjectDot } from './mock/ui'
import { Chips } from './shot'

const tiles: { title: string; body: string; icon: LucideIcon }[] = [
	{
		title: 'Web app',
		body: 'Three panes on a laptop, one at a time on a phone. Light and dark.',
		icon: Globe,
	},
	{
		title: 'On your home screen',
		body: 'Install it from the browser on iPhone, Android or desktop. It opens like an app, with your logo.',
		icon: Smartphone,
	},
	{
		title: 'Push notifications',
		body: 'One per new email, even with the app closed. Pick the mailboxes that may notify you.',
		icon: Bell,
	},
	{
		title: 'Native Mac app',
		body: 'SwiftUI, with compose windows, an unread badge on the Dock and the shortcuts you know from Mail.',
		icon: Laptop,
	},
]

const mobileRows = [
	{ from: 'Priya Raman', subject: 'Wholesale order #1043', date: '08:51', color: 'oklch(0.68 0.15 155)', unread: true },
	{ from: 'Omar Haddad', subject: 'Re: Launch checklist', date: '09:15', color: 'oklch(0.62 0.19 268)' },
	{ from: 'Lena Fischer', subject: 'Photos from the shoot', date: 'Yesterday', color: 'oklch(0.75 0.15 70)' },
	{ from: 'Marco Bellini', subject: 'Can we move our call?', date: 'Yesterday', color: 'oklch(0.62 0.19 268)' },
	{ from: 'Hannah Cho', subject: 'Contract for the spring campaign', date: 'Wed', color: 'oklch(0.62 0.19 268)' },
]

function MacWindow() {
	return (
		<div className="shot overflow-hidden rounded-xl border border-m-line bg-m-bg text-m-fg">
			<div className="flex h-9 items-center gap-1.5 border-b border-m-line bg-m-surface px-3">
				<span className="size-2.5 rounded-full bg-[#ff5f57]" />
				<span className="size-2.5 rounded-full bg-[#febc2e]" />
				<span className="size-2.5 rounded-full bg-[#28c840]" />
				<span className="flex-1 text-center text-xs font-medium text-m-muted">Inbox</span>
			</div>
			<div className="flex h-[300px] text-sm">
				<div className="w-[150px] shrink-0 border-r border-m-line bg-m-surface/60 p-2">
					{[
						['Inbox', true],
						['Starred', false],
						['Sent', false],
						['Archive', false],
					].map(([label, active]) => (
						<div
							key={String(label)}
							className={`flex items-center gap-2 rounded-md px-2 py-1 ${active ? 'bg-m-accent/15' : ''}`}
						>
							{label === 'Inbox' ? (
								<Inbox className="size-3.5 text-m-accent" />
							) : (
								<Star className="size-3.5 text-m-muted" />
							)}
							{label}
						</div>
					))}
					<div className="mt-3 px-2 text-[10px] font-medium tracking-wide text-m-muted uppercase">Projects</div>
					{[
						['Northwind', 'oklch(0.62 0.19 268)'],
						['Kestrel Studio', 'oklch(0.75 0.15 70)'],
						['Juniper Goods', 'oklch(0.68 0.15 155)'],
					].map(([name, color]) => (
						<div key={name} className="flex items-center gap-2 px-2 py-1">
							<ProjectDot color={color ?? ''} className="size-2" />
							<span className="truncate">{name}</span>
						</div>
					))}
				</div>
				<div className="w-[230px] shrink-0 border-r border-m-line">
					{mobileRows.slice(0, 4).map(row => (
						<div key={row.subject} className="border-b border-m-line px-3 py-2">
							<div className="flex items-center gap-2">
								<span className={`flex-1 truncate text-[13px] ${row.unread ? 'font-semibold' : ''}`}>{row.from}</span>
								<span className="text-[11px] text-m-muted">{row.date}</span>
							</div>
							<div className="truncate text-xs text-m-muted">{row.subject}</div>
						</div>
					))}
				</div>
				<div className="min-w-0 flex-1 p-4">
					<div className="font-semibold">Wholesale order #1043</div>
					<div className="mt-3 flex items-center gap-2">
						<Avatar name="Priya Raman" className="size-6 text-[10px]" />
						<span className="text-xs">Priya Raman</span>
					</div>
					<div className="mt-3 flex flex-col gap-1.5">
						<span className="h-2 w-[90%] rounded-full bg-m-default" />
						<span className="h-2 w-[75%] rounded-full bg-m-default" />
						<span className="h-2 w-[82%] rounded-full bg-m-default" />
					</div>
				</div>
			</div>
		</div>
	)
}

function Phone() {
	return (
		<div className="shot w-[230px] overflow-hidden rounded-[34px] border-[6px] border-m-surface-2 bg-m-bg text-m-fg">
			<div className="flex items-center justify-between px-5 pt-2.5 pb-1 text-[11px] font-semibold">
				<span>9:41</span>
				<span className="h-4 w-16 rounded-full bg-black/80" />
				<span className="w-6" />
			</div>
			<div className="mx-2.5 mt-1.5 flex gap-2 rounded-2xl bg-m-surface p-2.5 shadow-lg">
				<span className="[&_svg]:size-7">
					<LogoMark />
				</span>
				<div className="min-w-0 flex-1 text-[11px] leading-4">
					<div className="flex">
						<span className="flex-1 font-semibold">Priya Raman</span>
						<span className="text-m-muted">now</span>
					</div>
					<div className="truncate">Wholesale order #1043</div>
					<div className="truncate text-m-muted">We would like to order 40 units</div>
				</div>
			</div>
			<div className="mt-3 px-4 text-[15px] font-semibold">Inbox</div>
			<div className="mt-1 pb-6">
				{mobileRows.map(row => (
					<div key={row.subject} className="flex gap-2.5 border-b border-m-line px-4 py-2">
						<Avatar name={row.from} className="size-7 text-[10px]" />
						<div className="min-w-0 flex-1">
							<div className="flex items-center gap-1.5">
								<span className={`flex-1 truncate text-[12px] ${row.unread ? 'font-semibold' : ''}`}>{row.from}</span>
								<span className="text-[10px] text-m-muted">{row.date}</span>
							</div>
							<div className="flex items-center gap-1">
								<span className="size-1.5 shrink-0 rounded-full" style={{ background: row.color }} />
								<span className="truncate text-[11px] text-m-muted">{row.subject}</span>
							</div>
						</div>
					</div>
				))}
			</div>
		</div>
	)
}

/** Where Mailroom runs: the Mac app and a phone with a notification, then the four ways in as tiles. */
export function AppsSection() {
	return (
		<section
			id="apps"
			aria-labelledby="apps-title"
			className="mx-auto flex max-w-[1200px] scroll-mt-8 flex-col gap-12 px-6 pb-28"
		>
			<div className="grid items-center gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
				<div className="rise flex flex-col gap-4 lg:order-2">
					<span className="text-[13.5px] font-medium text-accent-bright">Web, phone and Mac</span>
					<h2
						id="apps-title"
						className="text-[clamp(32px,4vw,44px)] leading-[1.08] font-semibold tracking-[-0.035em] text-balance text-ink"
					>
						Wherever you read mail.
					</h2>
					<p className="text-[17px] leading-[1.55] text-ink-soft">
						The same inbox in the browser, as an app on your phone, and in a native Mac app. Changes show up everywhere
						at once over one live connection, so a thread you archive on the Mac is gone on your phone.
					</p>
					<Chips
						items={[
							'Live updates',
							'Notifications per mailbox',
							'Unread badge',
							'Sign in with a code from the browser',
						]}
						className="mt-1"
					/>
				</div>
				<div
					role="img"
					aria-label="Mailroom for Mac with the inbox open, and a phone showing a new-mail notification above the inbox"
					data-nosnippet
					className="rise relative min-w-0 pb-10 lg:order-1"
				>
					<div className="overflow-hidden pr-16 sm:pr-24">
						<div className="w-[640px] max-w-none sm:w-full">
							<MacWindow />
						</div>
					</div>
					<div className="absolute right-0 bottom-0 origin-bottom-right scale-[0.72] sm:scale-90">
						<Phone />
					</div>
				</div>
			</div>

			<ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{tiles.map(({ title, body, icon: TileIcon }) => (
					<li key={title} className="rise lift flex flex-col gap-2.5 rounded-xl bg-surface p-5">
						<span
							aria-hidden
							className="flex size-8.5 items-center justify-center rounded-lg bg-accent/16 text-accent-icon"
						>
							<TileIcon size={17} strokeWidth={1.8} />
						</span>
						<h3 className="mt-1 text-[16px] font-semibold text-ink">{title}</h3>
						<p className="text-[14.5px] leading-[1.6] text-ink-card">{body}</p>
					</li>
				))}
			</ul>
			<a href={links.macApp} className="rise -mt-4 flex w-fit items-center gap-2 text-[15px] font-medium text-ink-body">
				Build the Mac app
				<ArrowRight size={16} strokeWidth={2.2} className="text-ink-muted" aria-hidden />
			</a>
		</section>
	)
}
