import { brand } from './site'

/**
 * The mark for generated images (share card, app icons). Satori draws SVG but not the page's CSS, so the
 * gradient is a background on a box and the envelope an SVG on top. `inset` is the envelope's share of
 * the box; `radius` the corner radius as a share of the size (0 for a full square).
 */
export function MarkImage({ size, inset = 0.5, radius = 0.27 }: { size: number; inset?: number; radius?: number }) {
	const envelope = size * inset
	return (
		<div
			style={{
				width: size,
				height: size,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				borderRadius: size * radius,
				background: `linear-gradient(180deg, ${brand.colors.from} 0%, ${brand.colors.to} 100%)`,
			}}
		>
			<svg
				width={envelope}
				height={envelope}
				viewBox="6 6 16 16"
				fill="none"
				stroke="white"
				strokeWidth="1.8"
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<rect x="7" y="8.5" width="14" height="11" rx="2" />
				<path d="m7.5 10.25 6.5 4.6 6.5-4.6" />
			</svg>
		</div>
	)
}
