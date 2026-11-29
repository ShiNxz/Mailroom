import { ArrowRight, Check } from 'lucide-react'
import { brand, links } from '@/lib/site'

const promises = ['Open source', `${brand.license} license`, 'Self-hosted', 'Any IMAP mailbox']

export function Hero() {
	return (
		<section
			aria-labelledby="hero-title"
			className="relative mx-auto flex max-w-[1200px] flex-col items-center px-6 pt-21 pb-16 text-center"
		>
			<a
				href="#mcp"
				className="inline-flex items-center gap-2.5 rounded-lg bg-accent/10 py-1 pr-3 pl-1 text-[13.5px] shadow-[var(--ring-badge)]"
			>
				<span className="rounded-md bg-accent px-2 py-0.75 text-xs font-semibold text-on-accent">New</span>
				Connect Claude, ChatGPT or Cursor to your mail
				<ArrowRight size={14} strokeWidth={2.2} className="text-accent-bright" aria-hidden />
			</a>

			<h1
				id="hero-title"
				className="mt-7 max-w-[960px] text-[clamp(42px,6vw,84px)] leading-none font-semibold tracking-[-0.048em]"
			>
				<span className="text-ink">Mail for every project.</span>
				<br />
				<span className="text-ink-dim">One fast inbox.</span>
			</h1>
			<p className="mt-6.5 max-w-[660px] text-[19px] leading-[1.55] text-ink-soft">
				{brand.name} is a self-hosted mail client for running many brands, clients and domains from one place. Connect
				any IMAP mailbox, group mailboxes into projects, and give each person only the mailboxes they need.
			</p>

			<div className="mt-9 flex flex-wrap items-center justify-center gap-x-6.5 gap-y-3.5">
				<a
					href={links.selfHost}
					className="flex h-11.5 items-center gap-2.25 rounded-lg bg-accent pr-4.5 pl-5 text-[15px] font-medium text-on-accent shadow-[var(--shadow-accent)] hover:bg-accent-hover hover:text-on-accent"
				>
					Self-host it
					<ArrowRight size={16} strokeWidth={2.2} aria-hidden />
				</a>
				<a href="#inbox" className="flex items-center gap-2 text-[15px] font-medium text-ink-body">
					See what it does
					<ArrowRight size={16} strokeWidth={2.2} className="text-ink-muted" aria-hidden />
				</a>
			</div>

			<ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[13px] text-ink-muted">
				{promises.map(promise => (
					<li key={promise} className="flex items-center gap-1.5">
						<Check size={14} strokeWidth={2.4} className="text-accent-bright" aria-hidden />
						{promise}
					</li>
				))}
			</ul>
		</section>
	)
}
