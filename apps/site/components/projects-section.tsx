import { Pencil, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { Avatar, MockButton, ProjectDot } from './mock/ui'
import { SectionHeading } from './section-heading'
import { Chips, Shot } from './shot'

const northwind = 'oklch(0.62 0.19 268)'
const kestrel = 'oklch(0.75 0.15 70)'
const juniper = 'oklch(0.68 0.15 155)'

const mailboxes = [
	{ address: 'hello@northwind.co', name: 'Northwind', status: 'Up to date', tone: 'bg-m-success' },
	{ address: 'billing@northwind.co', name: 'Northwind Billing', status: 'Up to date', tone: 'bg-m-success' },
	{ address: 'press@northwind.co', name: 'Northwind Press', status: 'Syncing', tone: 'bg-m-accent' },
	{ address: 'support@northwind.help', name: 'Northwind Support', status: 'Up to date', tone: 'bg-m-success' },
]

function ProjectScreen() {
	return (
		<div className="flex flex-col gap-4 p-5">
			<div className="flex items-center gap-3">
				<ProjectDot color={northwind} className="size-3.5" />
				<span className="flex-1 text-lg font-semibold">Northwind</span>
				<MockButton className="h-8">
					<Plus /> Mailbox
				</MockButton>
			</div>
			<div className="rounded-2xl border border-m-line bg-m-surface">
				<div className="border-b border-m-line px-4 py-2.5 text-xs font-medium text-m-muted">Domains</div>
				{[
					['northwind.co', '96'],
					['northwind.help', '88'],
				].map(([domain, score]) => (
					<div key={domain} className="flex items-center gap-3 border-b border-m-line px-4 py-2.5 last:border-0">
						<span className="flex-1 text-sm">{domain}</span>
						<span className="rounded-md bg-m-success/14 px-2 py-0.5 text-xs font-medium text-m-success">
							Health {score}
						</span>
					</div>
				))}
			</div>
			<div className="rounded-2xl border border-m-line bg-m-surface">
				<div className="border-b border-m-line px-4 py-2.5 text-xs font-medium text-m-muted">Mailboxes</div>
				{mailboxes.map(box => (
					<div key={box.address} className="flex items-center gap-3 border-b border-m-line px-4 py-2.5 last:border-0">
						<div className="min-w-0 flex-1">
							<div className="truncate text-sm font-medium">{box.address}</div>
							<div className="truncate text-xs text-m-muted">{box.name}</div>
						</div>
						<span className="flex items-center gap-1.5 text-xs text-m-muted">
							<span className={`size-2 rounded-full ${box.tone}`} />
							{box.status}
						</span>
					</div>
				))}
			</div>
		</div>
	)
}

function Grant({ color, children }: { color: string; children: ReactNode }) {
	return (
		<span className="inline-flex items-center gap-1 rounded-md bg-m-default px-1.5 py-0.5 text-[11px] text-m-muted">
			<span className="size-1.5 rounded-full" style={{ background: color }} />
			{children}
		</span>
	)
}

function Tag({ children, accent }: { children: ReactNode; accent?: boolean }) {
	return (
		<span
			className={`rounded-md px-1.5 py-px text-[11px] font-medium ${accent ? 'bg-m-accent/14 text-m-accent' : 'bg-m-default text-m-muted'}`}
		>
			{children}
		</span>
	)
}

const people: {
	name: string
	email: string
	role?: string
	signIn: string
	grants?: { color: string; label: string }[]
}[] = [
	{ name: 'Alex Moreno', email: 'alex@northwind.co', role: 'Owner', signIn: '2 passkeys' },
	{ name: 'Rina Sato', email: 'rina@northwind.co', role: 'Admin', signIn: 'Authenticator' },
	{
		name: 'Omar Haddad',
		email: 'omar@northwind.co',
		signIn: '1 passkey',
		grants: [
			{ color: northwind, label: 'Northwind: all' },
			{ color: kestrel, label: 'Kestrel Studio: 1 mailbox' },
		],
	},
	{
		name: 'Jess Park',
		email: 'jess@juniper.shop',
		signIn: 'Authenticator',
		grants: [{ color: juniper, label: 'Juniper Goods: 2 mailboxes' }],
	},
]

function PeopleScreen() {
	return (
		<div className="flex flex-col gap-3 p-5">
			<div className="flex items-center gap-3">
				<span className="flex-1 text-lg font-semibold">People</span>
				<MockButton className="h-8">
					<Plus /> Add person
				</MockButton>
			</div>
			<div className="rounded-2xl border border-m-line bg-m-surface">
				{people.map(person => (
					<div key={person.email} className="flex items-center gap-3 border-b border-m-line px-4 py-3 last:border-0">
						<Avatar name={person.name} className="size-8.5 text-xs" />
						<div className="min-w-0 flex-1">
							<div className="flex flex-wrap items-center gap-1.5">
								<span className="truncate text-sm font-medium">{person.name}</span>
								{person.role ? <Tag accent={person.role === 'Owner'}>{person.role}</Tag> : null}
								<Tag>{person.signIn}</Tag>
							</div>
							<div className="truncate text-xs text-m-muted">{person.email}</div>
							{person.grants ? (
								<div className="mt-1 flex flex-wrap gap-1">
									{person.grants.map(grant => (
										<Grant key={grant.label} color={grant.color}>
											{grant.label}
										</Grant>
									))}
								</div>
							) : null}
						</div>
						<Pencil className="size-4 text-m-muted" />
					</div>
				))}
			</div>
		</div>
	)
}

function BrandingScreen() {
	return (
		<div className="flex flex-col gap-4 p-5">
			<span className="text-lg font-semibold">Branding</span>
			<div className="flex flex-col gap-4 rounded-2xl border border-m-line bg-m-surface p-4">
				<div className="flex flex-col gap-1.5">
					<span className="text-sm font-medium">Name</span>
					<span className="flex h-9 items-center rounded-xl border border-m-line bg-m-field px-3 text-sm">
						Northwind Mail
					</span>
				</div>
				<div className="flex items-center gap-3">
					<span
						aria-hidden
						className="flex size-12 items-center justify-center rounded-xl text-lg font-bold text-white"
						style={{ background: `linear-gradient(135deg, ${northwind}, oklch(0.5 0.2 285))` }}
					>
						N
					</span>
					<div className="min-w-0 flex-1">
						<div className="text-sm font-medium">Logo</div>
						<div className="text-xs text-m-muted">Tab icon, sidebar and the installed app&apos;s icon</div>
					</div>
					<MockButton className="h-8">Change</MockButton>
				</div>
			</div>
			<div className="flex items-center gap-3 rounded-2xl border border-m-line bg-m-surface p-3">
				<span className="text-xs text-m-muted">Preview</span>
				<span className="flex items-center gap-2 rounded-lg bg-m-default px-2.5 py-1.5 text-sm">
					<span
						aria-hidden
						className="flex size-4 items-center justify-center rounded text-[9px] font-bold text-white"
						style={{ background: northwind }}
					>
						N
					</span>
					Inbox · Northwind Mail
				</span>
			</div>
		</div>
	)
}

interface Row {
	title: string
	body: ReactNode
	chips: string[]
	label: string
	screen: ReactNode
}

const rows: Row[] = [
	{
		title: 'A project per brand or client',
		body: 'A project holds the domains and mailboxes that belong together, with a color you will see on every row from it. Connect any IMAP and SMTP mailbox: the settings for common providers fill in from the address.',
		chips: ['Any IMAP and SMTP server', 'Drag to reorder', 'Hide what you never read', 'Passwords encrypted at rest'],
		label: 'The Northwind project: two domains with health scores and four mailboxes, three up to date and one syncing',
		screen: <ProjectScreen />,
	},
	{
		title: 'People see only what you share',
		body: 'Admins see every project. Members get a whole project, or only the mailboxes they answer, and nothing else shows up for them: not in the inbox, not in search, not over the API.',
		chips: ['Owner, admins, members', 'Per project or per mailbox', 'Disable an account', 'Reset a lost passkey'],
		label:
			'People: an owner with two passkeys, an admin, a member with all of Northwind and one Kestrel Studio mailbox, and a member with two Juniper Goods mailboxes',
		screen: <PeopleScreen />,
	},
	{
		title: 'Your name and logo',
		body: 'Rename the app and give it your logo under Settings. The tab, the sidebar and the icon on people’s home screens use it, so the team sees your mail tool, not ours.',
		chips: ['App name', 'Logo', 'Home screen icon'],
		label: 'Branding settings: the name Northwind Mail and a logo, with a preview of the browser tab',
		screen: <BrandingScreen />,
	},
]

/** Projects, people and branding, in alternating text and screen rows. */
export function ProjectsSection() {
	return (
		<section
			id="projects"
			aria-labelledby="projects-title"
			className="mx-auto flex max-w-[1200px] scroll-mt-8 flex-col gap-14 px-6 pb-28"
		>
			<SectionHeading id="projects-title" eyebrow="Projects and people" title="Organized by project.">
				One place for every brand you run. Mailboxes stay connected on the server, so nobody needs the mailbox password
				to read or send.
			</SectionHeading>
			<div className="flex flex-col gap-16 lg:gap-20">
				{rows.map((row, index) => (
					<div
						key={row.title}
						className={`grid items-center gap-x-14 gap-y-8 ${
							index % 2 === 0
								? 'lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]'
								: 'lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]'
						}`}
					>
						<div className={`rise flex min-w-0 flex-col gap-3.5 ${index % 2 === 0 ? 'lg:order-2' : ''}`}>
							<h3 className="text-[clamp(22px,2.4vw,28px)] leading-[1.15] font-semibold tracking-[-0.025em] text-ink">
								{row.title}
							</h3>
							<p className="text-[16px] leading-[1.6] text-ink-soft">{row.body}</p>
							<Chips items={row.chips} className="mt-1.5" />
						</div>
						<div className={`rise min-w-0 ${index % 2 === 0 ? 'lg:order-1' : ''}`}>
							<Shot label={row.label} className="mx-auto max-w-[560px]">
								{row.screen}
							</Shot>
						</div>
					</div>
				))}
			</div>
		</section>
	)
}
