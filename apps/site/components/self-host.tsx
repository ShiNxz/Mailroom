import { ArrowRight } from 'lucide-react'
import { links } from '@/lib/site'

// The services of a Mailroom install, as the README's "Self-host" and "Deploy" sections list them.
const rows = [
	{
		name: 'mailroom-web',
		tag: 'the only public one',
		dot: 'bg-tone-violet-dot',
		halo: 'bg-tone-violet',
		chip: 'bg-tone-violet text-tone-violet-fg',
	},
	{
		name: 'mailroom-server',
		tag: 'API',
		dot: 'bg-tone-green-dot',
		halo: 'bg-tone-green',
		chip: 'bg-tone-green text-tone-green-fg',
	},
	{
		name: 'mailroom-server worker',
		tag: 'IMAP sync, sending',
		dot: 'bg-tone-green-dot',
		halo: 'bg-tone-green',
		chip: 'bg-tone-green text-tone-green-fg',
	},
	{
		name: 'postgres, redis',
		tag: 'yours',
		dot: 'bg-tone-gray-dot',
		halo: 'bg-tone-gray',
		chip: 'bg-tone-gray text-tone-gray-fg',
	},
]

export function SelfHost() {
	return (
		<section id="self-host" aria-labelledby="self-host-title" className="mx-auto max-w-[1200px] scroll-mt-8 px-6 pb-24">
			<div className="edge-block flex flex-wrap items-center gap-10 rounded-2xl bg-[radial-gradient(620px_320px_at_0%_0%,var(--color-block-wash),transparent_70%),var(--color-surface)] p-[clamp(24px,4vw,44px)]">
				<div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3.5">
					<span className="text-[13.5px] font-medium text-accent-bright">Self-hosted</span>
					<h2
						id="self-host-title"
						className="text-[clamp(28px,3vw,36px)] leading-[1.1] font-semibold tracking-[-0.03em] text-ink"
					>
						Your server, your mail.
					</h2>
					<p className="text-base leading-[1.6] text-ink-soft">
						Two Docker images for amd64 and arm64: the web app, and the server that runs as the API and as the sync
						worker. Postgres keeps the mail and Redis carries live events, both on your own machine.
					</p>
					<a href={links.selfHost} className="mt-1 flex w-fit items-center gap-2 text-[15px] font-medium text-ink-body">
						Read the self-hosting guide
						<ArrowRight size={16} strokeWidth={2.2} className="text-ink-muted" aria-hidden />
					</a>
				</div>
				<ul aria-label="Services" className="flex min-w-0 flex-[1_1_340px] flex-col gap-2 font-mono text-[13px]">
					{rows.map(row => (
						<li
							key={row.name}
							className="hairline flex items-center gap-3 rounded-[10px] bg-surface-sunken px-3 py-2.5 text-ink-body"
						>
							<span aria-hidden className={`flex size-8 shrink-0 items-center justify-center rounded-full ${row.halo}`}>
								<span className={`size-2 rounded-full ${row.dot}`} />
							</span>
							<span className="min-w-0 truncate">{row.name}</span>
							<span
								className={`ml-auto rounded-md px-2 py-0.75 font-sans text-xs font-medium whitespace-nowrap ${row.chip}`}
							>
								{row.tag}
							</span>
						</li>
					))}
				</ul>
			</div>
		</section>
	)
}
