import {
	CircleAlert,
	CircleCheck,
	ClipboardCopy,
	Copy,
	Info,
	type LucideIcon,
	RefreshCw,
	Server,
	ShieldBan,
	TriangleAlert,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { MockButton } from './mock/ui'
import { Shot } from './shot'

// The checks of apps/server/src/health/dns.ts, as the badges above the screen.
const checks = ['MX', 'SPF', 'DKIM', 'DMARC', 'Reverse DNS', 'Blocklists', 'MTA-STS', 'TLS reporting', 'BIMI']

const facts: { title: string; body: string; icon: LucideIcon }[] = [
	{
		title: 'The record to add',
		body: 'A failing check shows the type, name and value of the DNS record that fixes it, each with a copy button.',
		icon: ClipboardCopy,
	},
	{
		title: 'SPF that adds up',
		body: 'Counts the DNS lookups against the limit of 10 and checks that the servers your mailboxes send through are allowed.',
		icon: Server,
	},
	{
		title: 'Blocklists and reverse DNS',
		body: 'The sending servers are checked against the common blocklists, and their addresses need a name that points back.',
		icon: ShieldBan,
	},
	{
		title: 'Knows your provider',
		body: 'Google Workspace, Microsoft 365, Fastmail, Zoho, Proton and more are recognized, with their own records. Checked again every 12 hours.',
		icon: RefreshCw,
	},
]

type Status = 'pass' | 'warn' | 'fail' | 'info'

const icons: Record<Status, ReactNode> = {
	pass: <CircleCheck className="size-4 text-m-success" />,
	warn: <TriangleAlert className="size-4 text-m-warning" />,
	fail: <CircleAlert className="size-4 text-m-danger" />,
	info: <Info className="size-4 text-m-muted" />,
}

const left: { label: string; status: Status; summary: string }[] = [
	{ label: 'MX records', status: 'pass', summary: 'Google Workspace receives mail for this domain.' },
	{ label: 'SPF', status: 'pass', summary: 'Valid, 4 of 10 lookups used. Every sending server is allowed.' },
	{ label: 'DKIM', status: 'pass', summary: 'Found for the google selector.' },
]

const right: { label: string; status: Status; summary: string }[] = [
	{ label: 'Reverse DNS', status: 'pass', summary: 'Handled by Google Workspace.' },
	{ label: 'Blocklists', status: 'pass', summary: 'Shared Google Workspace servers, monitored by them.' },
	{ label: 'MTA-STS', status: 'info', summary: 'Not set up. Optional: makes senders require TLS.' },
	{ label: 'TLS reporting', status: 'info', summary: 'Not set up. Optional: reports on failed TLS deliveries.' },
	{ label: 'BIMI logo', status: 'info', summary: 'Not set up. Shows your logo in some inboxes.' },
]

function CheckRow({ label, status, summary }: { label: string; status: Status; summary: string }) {
	return (
		<div className="flex items-start gap-3 border-b border-m-line py-2.5 last:border-0">
			<span className="pt-0.5">{icons[status]}</span>
			<span className="min-w-0 flex-1">
				<span className="block text-sm font-medium">{label}</span>
				<span className="block text-sm text-m-muted">{summary}</span>
			</span>
		</div>
	)
}

function ScoreRing({ score }: { score: number }) {
	const c = 2 * Math.PI * 28
	return (
		<div className="relative size-16 shrink-0">
			<svg viewBox="0 0 64 64" className="size-16 -rotate-90" aria-hidden>
				<circle cx="32" cy="32" r="28" fill="none" strokeWidth="6" className="stroke-m-default" />
				<circle
					cx="32"
					cy="32"
					r="28"
					fill="none"
					strokeWidth="6"
					strokeLinecap="round"
					className="stroke-m-success"
					strokeDasharray={c}
					strokeDashoffset={c * (1 - score / 100)}
				/>
			</svg>
			<span className="absolute inset-0 flex items-center justify-center text-lg font-semibold">{score}</span>
		</div>
	)
}

function HealthScreen() {
	return (
		<div className="m-4 rounded-2xl border border-m-line bg-m-surface sm:m-5">
			<div className="flex items-center gap-4 border-b border-m-line p-4">
				<ScoreRing score={84} />
				<div className="min-w-0 flex-1">
					<div className="text-lg font-semibold">northwind.co</div>
					<div className="text-sm text-m-muted">1 problem to fix · checked 2 hours ago</div>
				</div>
				<MockButton>
					<RefreshCw /> Check again
				</MockButton>
			</div>
			<div className="grid gap-x-8 px-4 pb-2 md:grid-cols-2">
				<div>
					{left.map(check => (
						<CheckRow key={check.label} {...check} />
					))}
					<div className="border-b border-m-line py-2.5 md:border-0">
						<div className="flex items-start gap-3">
							<span className="pt-0.5">{icons.warn}</span>
							<span className="min-w-0 flex-1">
								<span className="block text-sm font-medium">DMARC</span>
								<span className="block text-sm text-m-muted">
									p=none: receivers report spoofed mail but still deliver it.
								</span>
							</span>
						</div>
						<div className="mt-2.5 ml-7 rounded-xl border border-m-accent/30 bg-m-accent/5 p-3">
							<div className="mb-2 text-xs font-semibold tracking-wide text-m-accent uppercase">Add this record</div>
							<div className="grid grid-cols-[52px_1fr_auto] items-center gap-x-3 gap-y-1.5 text-xs">
								<span className="text-m-muted">Type</span>
								<code className="font-mono">TXT</code>
								<span />
								<span className="text-m-muted">Name</span>
								<code className="font-mono">_dmarc.northwind.co</code>
								<Copy className="size-3.5 text-m-muted" />
								<span className="text-m-muted">Value</span>
								<code className="font-mono break-all">v=DMARC1; p=quarantine; rua=mailto:dmarc@northwind.co</code>
								<Copy className="size-3.5 text-m-muted" />
							</div>
						</div>
					</div>
				</div>
				<div>
					{right.map(check => (
						<CheckRow key={check.label} {...check} />
					))}
				</div>
			</div>
		</div>
	)
}

/** Domain health: the checks as badges, one wide screen, then four short facts. */
export function DomainsSection() {
	return (
		<section
			id="domains"
			aria-labelledby="domains-title"
			className="mx-auto flex max-w-[1200px] scroll-mt-8 flex-col gap-11 px-6 pb-28"
		>
			<div className="rise mx-auto flex max-w-[760px] flex-col items-center gap-4 text-center">
				<span className="text-[13.5px] font-medium text-accent-bright">Domain health</span>
				<h2
					id="domains-title"
					className="text-[clamp(32px,4vw,44px)] leading-[1.08] font-semibold tracking-[-0.035em] text-balance text-ink"
				>
					Know why mail lands in spam.
				</h2>
				<p className="text-[17px] leading-[1.55] text-ink-soft">
					Every domain in a project gets a health score from nine checks, with what is wrong in plain words and the
					record that fixes it.
				</p>
				<ul aria-label="Checks" className="mt-2 flex flex-wrap justify-center gap-2">
					{checks.map(check => (
						<li key={check} className="lift flex items-center gap-2 rounded-lg bg-surface py-1.5 pr-3 pl-2">
							<CircleCheck aria-hidden size={15} className="text-tone-green-dot" />
							<span className="text-[14px] text-ink-body">{check}</span>
						</li>
					))}
				</ul>
			</div>

			<Shot
				label="Domain health for northwind.co: a score of 84, MX, SPF and DKIM passing, a DMARC warning with the TXT record to add, and the optional MTA-STS, TLS reporting and BIMI checks"
				phoneCut
				minWidth="min-w-[720px]"
				className="rise"
			>
				<HealthScreen />
			</Shot>

			<ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
				{facts.map(({ title, body, icon: FactIcon }) => (
					<li key={title} className="rise flex flex-col gap-2.5">
						<span
							aria-hidden
							className="flex size-8.5 items-center justify-center rounded-lg bg-accent/16 text-accent-icon"
						>
							<FactIcon size={17} strokeWidth={1.8} />
						</span>
						<h3 className="mt-1 text-[16px] font-semibold text-ink">{title}</h3>
						<p className="text-[14.5px] leading-[1.6] text-ink-card">{body}</p>
					</li>
				))}
			</ul>
		</section>
	)
}
