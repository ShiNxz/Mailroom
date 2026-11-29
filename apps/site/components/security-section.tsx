import {
	Fingerprint,
	ImageOff,
	KeyRound,
	Laptop,
	type LucideIcon,
	MonitorSmartphone,
	Plus,
	ShieldCheck,
	Smartphone,
	Trash2,
} from 'lucide-react'
import { Avatar, MockButton, MockSwitch } from './mock/ui'
import { Shot } from './shot'

interface Item {
	title: string
	body: string
	icon: LucideIcon
}

const items: Item[] = [
	{
		title: 'Two-step sign-in for everyone',
		body: 'Every account needs a passkey (Touch ID, Face ID, Windows Hello, a security key) or an authenticator app, with recovery codes for the day you lose both.',
		icon: Fingerprint,
	},
	{
		title: 'Mail that cannot run code',
		body: 'HTML is cleaned and shown in a sandboxed frame with scripts off. Remote images stay hidden until you allow them, so senders cannot tell you opened their mail.',
		icon: ShieldCheck,
	},
	{
		title: 'Mailbox passwords stay on the server',
		body: 'They are encrypted with your server’s secret and used only to connect. People read and send without ever seeing them.',
		icon: KeyRound,
	},
	{
		title: 'Sessions you can see',
		body: 'Every browser and device you are signed in on, with a button to sign out the others. Failed sign-ins are throttled.',
		icon: MonitorSmartphone,
	},
]

function SecurityScreen() {
	return (
		<div className="flex flex-col gap-3 p-5">
			<div>
				<div className="text-lg font-semibold">Two-step sign-in</div>
				<div className="text-sm text-m-muted">
					Every sign-in needs your password and a passkey or authenticator code, or a passkey alone.
				</div>
			</div>
			<div className="rounded-2xl border border-m-line bg-m-surface">
				<div className="flex items-center gap-2 border-b border-m-line px-4 py-2.5">
					<Fingerprint className="size-4 text-m-muted" />
					<span className="flex-1 text-sm font-medium">Passkeys</span>
					<MockButton className="h-8 px-3">
						<Plus /> Add
					</MockButton>
				</div>
				{[
					['MacBook Pro', 'Touch ID · added Oct 2'],
					['iPhone', 'Face ID · added Oct 2'],
				].map(([name, meta]) => (
					<div key={name} className="flex items-center gap-3 border-b border-m-line px-4 py-2.5">
						<div className="min-w-0 flex-1">
							<div className="text-sm">{name}</div>
							<div className="text-xs text-m-muted">{meta}</div>
						</div>
						<Trash2 className="size-4 text-m-muted" />
					</div>
				))}
				<div className="flex items-center gap-3 border-b border-m-line px-4 py-3">
					<Smartphone className="size-4 text-m-muted" />
					<div className="min-w-0 flex-1">
						<div className="text-sm font-medium">Authenticator app</div>
						<div className="text-xs text-m-muted">6-digit codes from 1Password, Google Authenticator, Authy...</div>
					</div>
					<MockSwitch on />
				</div>
				<div className="flex items-center gap-3 px-4 py-3">
					<div className="min-w-0 flex-1">
						<div className="text-sm font-medium">Recovery codes</div>
						<div className="text-xs text-m-muted">For when the passkey and the phone are gone</div>
					</div>
					<MockButton className="h-8 px-3">New codes</MockButton>
				</div>
			</div>
		</div>
	)
}

function SafeReadingScreen() {
	return (
		<div className="px-5 pt-5 pb-6">
			<div className="flex items-start gap-3">
				<Avatar name="Brightline Offers" className="size-8 text-xs" />
				<div className="min-w-0 flex-1">
					<div className="text-sm font-medium">Brightline Offers</div>
					<div className="text-xs text-m-muted">to hello@northwind.co</div>
				</div>
				<span className="text-xs text-m-muted">08:02</span>
			</div>
			<div className="mt-4 flex items-center gap-2 rounded-lg bg-m-surface-2 px-3 py-2 text-xs text-m-muted">
				<ImageOff className="size-3.5 shrink-0" />
				<span className="flex-1">Remote images are hidden, so the sender can&apos;t tell you opened this.</span>
				<span className="font-medium text-m-accent">Show images</span>
			</div>
			<div className="mt-4 flex flex-col gap-2.5 text-sm">
				<div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-m-line text-xs text-m-muted">
					Image hidden
				</div>
				<p>Your 20% partner discount ends Friday. Reorder before then to keep the price.</p>
			</div>
		</div>
	)
}

function SessionsScreen() {
	return (
		<div className="flex flex-col gap-3 p-5">
			<div className="flex items-center">
				<span className="flex-1 text-lg font-semibold">Where you&apos;re signed in</span>
				<MockButton tone="ghost" className="h-8 px-3">
					Sign out others
				</MockButton>
			</div>
			<div className="rounded-2xl border border-m-line bg-m-surface">
				{[
					['Chrome on macOS', 'This browser', true],
					['Mailroom for Mac', 'Last active 2 hours ago', false],
					['Safari on iPhone', 'Last active yesterday', false],
				].map(([name, meta, current]) => (
					<div key={String(name)} className="flex items-center gap-3 border-b border-m-line px-4 py-2.5 last:border-0">
						<Laptop className="size-4 text-m-muted" />
						<div className="min-w-0 flex-1">
							<div className="text-sm">{name}</div>
							<div className="text-xs text-m-muted">{meta}</div>
						</div>
						{current ? (
							<span className="rounded-md bg-m-success/14 px-1.5 py-px text-[11px] font-medium text-m-success">
								Current
							</span>
						) : null}
					</div>
				))}
			</div>
		</div>
	)
}

/** Security: a compact list on the left, the sign-in settings and a safely shown email on the right. */
export function SecuritySection() {
	return (
		<section id="security" aria-labelledby="security-title" className="mx-auto max-w-[1200px] scroll-mt-8 px-6 pb-28">
			<div className="grid gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
				<div className="flex min-w-0 flex-col gap-9">
					<div className="rise flex flex-col gap-3.5">
						<span className="text-[13.5px] font-medium text-accent-bright">Security</span>
						<h2
							id="security-title"
							className="text-[clamp(32px,4vw,44px)] leading-[1.08] font-semibold tracking-[-0.035em] text-balance text-ink"
						>
							Shared mail without shared passwords.
						</h2>
					</div>
					<ul className="flex flex-col gap-6">
						{items.map(({ title, body, icon: ItemIcon }) => (
							<li key={title} className="rise flex gap-4">
								<span
									aria-hidden
									className="flex size-8.5 shrink-0 items-center justify-center rounded-lg bg-accent/16 text-accent-icon"
								>
									<ItemIcon size={17} strokeWidth={1.8} />
								</span>
								<div className="flex min-w-0 flex-1 flex-col gap-1.5">
									<h3 className="text-[16px] font-semibold text-ink">{title}</h3>
									<p className="text-[14.5px] leading-[1.6] text-ink-card">{body}</p>
								</div>
							</li>
						))}
					</ul>
				</div>
				<div className="flex min-w-0 flex-col gap-6 lg:pt-12">
					<Shot
						label="Two-step sign-in settings: two passkeys, the authenticator app turned on, and recovery codes"
						className="rise"
					>
						<SecurityScreen />
					</Shot>
					<div className="grid gap-6 md:grid-cols-2">
						<Shot label="An email with its remote images hidden and a Show images link" className="rise">
							<SafeReadingScreen />
						</Shot>
						<Shot
							label="Where you're signed in: this browser, the Mac app and Safari on an iPhone, with Sign out others"
							className="rise"
						>
							<SessionsScreen />
						</Shot>
					</div>
				</div>
			</div>
		</section>
	)
}
