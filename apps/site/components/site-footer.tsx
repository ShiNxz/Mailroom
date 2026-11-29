import { brand, links } from '@/lib/site'
import { LogoMark } from './logo'

export function SiteFooter() {
	return (
		<footer className="border-t border-line">
			<div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-5.5 gap-y-3 px-6 py-7 text-[13.5px] text-ink-muted">
				<span className="flex items-center gap-2 text-ink-soft">
					<LogoMark size={18} />
					{brand.name} · {brand.license}
				</span>
				<a href={links.github} className="text-ink-muted">
					GitHub
				</a>
				<a href={links.sdk} className="text-ink-muted">
					SDK
				</a>
				<a href={links.selfHost} className="text-ink-muted">
					Self-hosting
				</a>
				<a href={links.releases} className="text-ink-muted">
					Releases
				</a>
				<a href={links.license} className="text-ink-muted">
					License
				</a>
				<span className="ml-auto">No tracking on this site.</span>
			</div>
		</footer>
	)
}
