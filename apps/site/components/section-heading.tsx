import type { ReactNode } from 'react'

/** A section's eyebrow, h2 and lead. `id` goes on the h2, for the section's aria-labelledby. */
export function SectionHeading({
	id,
	eyebrow,
	title,
	children,
	center = false,
	className = '',
}: {
	id: string
	eyebrow: string
	title: string
	children?: ReactNode
	center?: boolean
	className?: string
}) {
	return (
		<div
			className={`flex max-w-[700px] flex-col gap-3.5 ${center ? 'mx-auto items-center text-center' : ''} ${className}`}
		>
			<span className="text-[13.5px] font-medium text-accent-bright">{eyebrow}</span>
			<h2
				id={id}
				className="text-[clamp(32px,4vw,44px)] leading-[1.08] font-semibold tracking-[-0.035em] text-balance text-ink"
			>
				{title}
			</h2>
			{children ? <p className="text-[17px] leading-[1.55] text-ink-soft">{children}</p> : null}
		</div>
	)
}
