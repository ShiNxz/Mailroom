import { useId } from 'react'
import { brand } from '@/lib/site'

/**
 * Mailroom's mark inline: the envelope on the indigo square, as the app draws its icons
 * (apps/web/app/pwa/[file]/route.tsx). Inline, so it costs no request and scales crisply.
 */
export function LogoMark({ size = 28 }: { size?: number }) {
	const id = useId()
	return (
		<svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" className="shrink-0">
			<defs>
				<linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={brand.colors.from} />
					<stop offset="1" stopColor={brand.colors.to} />
				</linearGradient>
			</defs>
			<rect width="28" height="28" rx="7.5" fill={`url(#${id})`} />
			<g fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
				<rect x="7" y="8.5" width="14" height="11" rx="2" />
				<path d="m7.5 10.25 6.5 4.6 6.5-4.6" />
			</g>
		</svg>
	)
}

export function Logo() {
	return (
		<span className="flex items-center gap-2.5 text-ink">
			<LogoMark />
			<span className="text-[17px] font-semibold tracking-[-0.015em]">{brand.name}</span>
		</span>
	)
}
