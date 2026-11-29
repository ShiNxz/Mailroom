import type { ReactNode } from 'react'

/*
 * Pieces of the Mailroom app, drawn for the page with the app's own colors (the `m-*` tokens) and sizes
 * (apps/web: HeroUI v3, lucide icons). Sizes are Tailwind's spacing scale only, never pixels, so a screen
 * inside `.scaled-ui` (the hero) scales with its box.
 */

const avatarHues = [268, 200, 150, 30, 330, 90, 240, 10]

/** A person's initials on a colored circle, as the app's PersonAvatar draws someone without a photo. */
export function Avatar({ name, className = 'size-10 text-sm' }: { name: string; className?: string }) {
	const initials = name
		.split(/\s+/)
		.map(part => part[0])
		.slice(0, 2)
		.join('')
		.toUpperCase()
	let hash = 0
	for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0
	const hue = avatarHues[Math.abs(hash) % avatarHues.length]
	return (
		<span
			aria-hidden
			className={`flex shrink-0 items-center justify-center rounded-full font-medium text-white ${className}`}
			style={{ background: `oklch(0.62 0.13 ${hue})` }}
		>
			{initials}
		</span>
	)
}

/** A project's color square, as in the sidebar. */
export function ProjectDot({ color, className = 'size-2.5' }: { color: string; className?: string }) {
	return <span aria-hidden className={`block shrink-0 rounded-sm ${className}`} style={{ background: color }} />
}

/** The app's buttons: accent (primary), secondary (gray) and ghost. */
export function MockButton({
	children,
	tone = 'secondary',
	className = '',
}: {
	children: ReactNode
	tone?: 'accent' | 'secondary' | 'ghost' | 'danger'
	className?: string
}) {
	const tones = {
		accent: 'bg-m-accent text-m-on-accent',
		secondary: 'bg-m-default text-m-fg',
		ghost: 'text-m-fg',
		danger: 'bg-m-danger/12 text-m-danger',
	}
	return (
		<span
			className={`inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl px-3.5 text-sm font-medium whitespace-nowrap [&_svg]:size-4 ${tones[tone]} ${className}`}
		>
			{children}
		</span>
	)
}

/** A small uppercase section title, as the sidebar and settings pages use. */
export function MockSectionTitle({ children, className = '' }: { children: ReactNode; className?: string }) {
	return (
		<div className={`px-3 pt-4 pb-1.5 text-xs font-medium tracking-wide text-m-muted uppercase ${className}`}>
			{children}
		</div>
	)
}

/** A radio dot, on or off. */
export function MockRadio({ on }: { on: boolean }) {
	return (
		<span
			aria-hidden
			className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
				on ? 'border-m-accent bg-m-accent' : 'border-m-muted/50 bg-m-field'
			}`}
		>
			{on ? <span className="size-1.5 rounded-full bg-m-on-accent" /> : null}
		</span>
	)
}

/** A checkbox, on or off. */
export function MockCheckbox({ on }: { on: boolean }) {
	return (
		<span
			aria-hidden
			className={`flex size-4 shrink-0 items-center justify-center rounded-[5px] border ${
				on ? 'border-m-accent bg-m-accent text-m-on-accent' : 'border-m-muted/50 bg-m-field'
			}`}
		>
			{on ? (
				<svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="2">
					<path d="m2.5 6.2 2.3 2.3 4.7-5" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			) : null}
		</span>
	)
}

/** A switch, on or off. */
export function MockSwitch({ on }: { on: boolean }) {
	return (
		<span
			aria-hidden
			className={`flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 ${on ? 'bg-m-accent' : 'bg-m-default'}`}
		>
			<span className={`size-4 rounded-full bg-white shadow-sm ${on ? 'ml-auto' : ''}`} />
		</span>
	)
}

/** A keyboard key, as the app's hints show them. */
export function Kbd({ children, className = '' }: { children: ReactNode; className?: string }) {
	return (
		<kbd
			className={`inline-flex min-w-6 items-center justify-center rounded-md bg-m-default px-1.5 font-mono text-xs text-m-fg ${className}`}
		>
			{children}
		</kbd>
	)
}
