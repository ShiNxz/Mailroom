import type { ReactNode } from 'react'

/*
 * Frames for the drawn app screens (components/mock/*). Each is one image to assistive tech (`role="img"`
 * with a description) and kept out of search snippets (`data-nosnippet`), since its text is demo data.
 */

/**
 * An app screen on the page: rounded, the app's background, a drop shadow and a faint indigo glow
 * (`.shot` in globals.css). `fade` dissolves the bottom into the page for screens that run on.
 * `phoneCut` draws wide screens at their full width on phones and cuts them on the right with a fade.
 */
export function Shot({
	label,
	children,
	className = '',
	fade = false,
	phoneCut = false,
	minWidth = '',
}: {
	label: string
	children: ReactNode
	className?: string
	fade?: boolean
	phoneCut?: boolean
	/** The width the screen needs before it is cut on phones, e.g. `min-w-[560px]`. */
	minWidth?: string
}) {
	return (
		<div
			role="img"
			aria-label={label}
			data-nosnippet
			className={`shot overflow-hidden rounded-xl bg-m-bg text-m-fg ${fade ? 'shot-fade' : ''} ${phoneCut ? 'shot-phone-cut' : ''} ${className}`}
		>
			<div className={phoneCut ? `${minWidth} sm:min-w-0` : ''}>{children}</div>
		</div>
	)
}

/**
 * A screen at the bottom of a bento cell that runs off the cell's bottom edge (and off the right edge when
 * it is wider than the cell).
 */
export function CellShot({
	label,
	children,
	className = '',
}: {
	label: string
	children: ReactNode
	/** Its width, e.g. `w-[520px]`; it may run off the right edge. */
	className?: string
}) {
	return (
		<div className="mt-auto overflow-hidden pl-5 sm:pl-6">
			<div
				role="img"
				aria-label={label}
				data-nosnippet
				className={`cell-shot max-w-none overflow-hidden rounded-tl-[10px] bg-m-bg text-m-fg ${className}`}
			>
				{children}
			</div>
		</div>
	)
}

/** Short facts as filled chips. */
export function Chips({ items, className = '' }: { items: readonly string[]; className?: string }) {
	return (
		<ul className={`flex flex-wrap gap-2 ${className}`}>
			{items.map(item => (
				<li key={item} className="rounded-md bg-chip px-2.5 py-1 text-[13px] leading-[1.45] text-ink-soft">
					{item}
				</li>
			))}
		</ul>
	)
}

/** A feature's icon in its tinted square. */
export function IconTile({ children }: { children: ReactNode }) {
	return (
		<span
			aria-hidden
			className="flex size-8.5 shrink-0 items-center justify-center rounded-lg bg-accent/16 text-accent-icon [&_svg]:size-[17px] [&_svg]:stroke-[1.8]"
		>
			{children}
		</span>
	)
}
