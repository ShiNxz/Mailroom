import { Archive, ArrowRight, Clock, MailOpen, Paperclip, Search, Star, Trash2, X } from 'lucide-react'
import { links } from '@/lib/site'
import { Avatar, MockCheckbox } from './mock/ui'
import { Chips, Shot } from './shot'

const facts = ['Newest mail first, full history after', 'Search across every mailbox', 'Right-click any row']

// The app's shortcuts (apps/web: app/(app)/layout.tsx, mail/page.tsx, components/mail/ThreadView.tsx,
// compose/Composer.tsx).
const shortcuts = [
	{ keys: ['c'], action: 'Compose' },
	{ keys: ['/'], action: 'Search' },
	{ keys: ['j', 'k'], action: 'Next, previous' },
	{ keys: ['x'], action: 'Select' },
	{ keys: ['r'], action: 'Reply' },
	{ keys: ['a'], action: 'Reply all' },
	{ keys: ['f'], action: 'Forward' },
	{ keys: ['e'], action: 'Archive' },
	{ keys: ['#'], action: 'Delete' },
	{ keys: ['s'], action: 'Star' },
	{ keys: ['⇧', 'U'], action: 'Mark unread' },
	{ keys: ['⌘', '↵'], action: 'Send' },
]

const results = [
	{
		from: 'Dana Whitfield',
		subject: 'Q4 invoice for the rebrand',
		snippet: 'Attached is the invoice for October and November.',
		date: '10:42',
		domain: 'kestrel.studio',
		color: 'oklch(0.75 0.15 70)',
		unread: true,
		attachment: true,
	},
	{
		from: 'Ledger Payments',
		subject: 'Invoice 2026-118 paid',
		snippet: 'We received 4,180.00 EUR for invoice 2026-118.',
		date: 'Yesterday',
		domain: 'northwind.co',
		color: 'oklch(0.62 0.19 268)',
		hover: true,
	},
	{
		from: 'Priya Raman',
		subject: 'Re: Wholesale order #1043',
		snippet: 'Could you send the invoice to our accounts address?',
		date: 'Wed',
		domain: 'juniper.shop',
		color: 'oklch(0.68 0.15 155)',
		starred: true,
	},
	{
		from: 'Tomas Novak',
		subject: 'Hosting invoice for November',
		snippet: 'Your invoice for November is ready. Amount due: 64.00 EUR.',
		date: 'Nov 3',
		domain: 'northwind.co',
		color: 'oklch(0.62 0.19 268)',
		attachment: true,
	},
]

function SearchScreen() {
	return (
		<div className="flex flex-col">
			<div className="flex h-14 items-center gap-2 border-b border-m-line px-4">
				<div className="min-w-0 flex-1">
					<div className="truncate font-semibold leading-tight">Search: invoice</div>
					<div className="text-xs text-m-muted">All projects</div>
				</div>
			</div>
			<div className="border-b border-m-line px-3 py-2">
				<div className="flex h-9 items-center gap-2 rounded-xl border border-m-accent/60 bg-m-field px-3 text-sm ring-2 ring-m-accent/20">
					<Search className="size-4 text-m-muted" />
					<span className="flex-1">invoice</span>
					<X className="size-4 text-m-muted" />
				</div>
			</div>
			{results.map(row => (
				<div
					key={row.subject}
					className={`relative flex gap-3 border-b border-m-line px-4 py-3 last:border-b-0 ${row.hover ? 'bg-m-default/50' : ''}`}
				>
					<Avatar name={row.from} />
					<div className="min-w-0 flex-1">
						<div className="flex items-center gap-2">
							<span className={`min-w-0 flex-1 truncate text-[15px] leading-5 ${row.unread ? 'font-semibold' : ''}`}>
								{row.from}
							</span>
							<span
								className={`shrink-0 text-xs ${row.unread ? 'font-semibold' : 'text-m-muted'} ${row.hover ? 'invisible' : ''}`}
							>
								{row.date}
							</span>
							<span className={`size-2 shrink-0 rounded-full ${row.unread ? 'bg-m-accent' : ''}`} />
						</div>
						<div className={`truncate text-sm leading-5 ${row.unread ? 'font-medium' : 'text-m-muted'}`}>
							{row.subject}
						</div>
						<div className="flex items-center gap-1.5">
							<span className="min-w-0 flex-1 truncate text-sm leading-5 text-m-muted">{row.snippet}</span>
							{row.attachment ? <Paperclip className="size-3.5 shrink-0 text-m-muted" /> : null}
							<span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-m-default px-1.5 py-px text-[10px] text-m-muted">
								<span className="size-1.5 rounded-full" style={{ background: row.color }} />
								{row.domain}
							</span>
							<Star
								className={`size-4 shrink-0 ${row.starred ? 'fill-m-warning text-m-warning' : 'text-m-muted/60'}`}
							/>
						</div>
					</div>
					{row.hover ? (
						<span className="absolute top-2 right-3 flex items-center gap-0.5 rounded-lg border border-m-line bg-m-surface p-0.5 text-m-muted shadow-sm [&_svg]:size-4">
							<span className="rounded-md p-1.5">
								<Archive />
							</span>
							<span className="rounded-md p-1.5">
								<Trash2 />
							</span>
							<span className="rounded-md bg-m-default p-1.5 text-m-fg">
								<MailOpen />
							</span>
							<span className="rounded-md p-1.5">
								<Clock />
							</span>
							<span className="flex items-center px-1">
								<MockCheckbox on={false} />
							</span>
						</span>
					) : null}
				</div>
			))}
		</div>
	)
}

/** The unified inbox: text and the search screen, then the keyboard shortcuts as tiles. */
export function InboxSection() {
	return (
		<section
			id="inbox"
			aria-labelledby="inbox-title"
			className="mx-auto flex max-w-[1200px] scroll-mt-8 flex-col gap-12 px-6 pb-28"
		>
			<div className="grid items-center gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
				<div className="rise flex flex-col gap-4">
					<span className="text-[13.5px] font-medium text-accent-bright">Unified inbox</span>
					<h2
						id="inbox-title"
						className="text-[clamp(32px,4vw,44px)] leading-[1.08] font-semibold tracking-[-0.035em] text-balance text-ink"
					>
						Every mailbox in one list.
					</h2>
					<p className="text-[17px] leading-[1.55] text-ink-soft">
						Mail from every project lands in one inbox, with the domain it came to on each row. Narrow it to one project
						or one mailbox from the sidebar, or search all of it. The newest page loads right away and the rest of the
						history syncs in the background.
					</p>
					<Chips items={facts} className="mt-1" />
					<a href={links.readme} className="mt-2 flex w-fit items-center gap-2 text-[15px] font-medium text-ink-body">
						How sync works
						<ArrowRight size={16} strokeWidth={2.2} className="text-ink-muted" aria-hidden />
					</a>
				</div>
				<Shot
					label="A search for invoice across all projects: four results from three domains, one row showing its archive, delete, mark read and snooze buttons"
					phoneCut
					minWidth="min-w-[520px]"
					className="rise"
				>
					<SearchScreen />
				</Shot>
			</div>

			<div className="rise flex flex-col gap-4">
				<h3 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">Keyboard first</h3>
				<ul
					aria-label="Keyboard shortcuts"
					className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6"
				>
					{shortcuts.map(shortcut => (
						<li
							key={shortcut.action}
							className="lift flex min-w-0 items-center gap-2.5 rounded-xl bg-surface p-2.5 sm:gap-3 sm:p-3"
						>
							<span className="flex shrink-0 gap-1">
								{shortcut.keys.map(key => (
									<kbd
										key={key}
										className="flex h-8 min-w-8 items-center justify-center rounded-[8px] bg-accent/14 px-2 font-mono text-[13px] font-semibold text-accent-icon sm:h-9 sm:min-w-9"
									>
										{key}
									</kbd>
								))}
							</span>
							<span className="min-w-0 text-[14px] leading-[1.25] font-medium text-ink">{shortcut.action}</span>
						</li>
					))}
				</ul>
			</div>
		</section>
	)
}
