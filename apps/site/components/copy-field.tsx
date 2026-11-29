'use client'

import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

const COPIED_FOR_MS = 1800

/**
 * A one-line value as a button: click (or Enter) copies it and flips to "Copied". `prompt` is the
 * character in front of it ($ for a command).
 */
export function CopyField({ value, label, prompt }: { value: string; label: string; prompt?: string }) {
	const [copied, setCopied] = useState(false)
	const textRef = useRef<HTMLSpanElement>(null)
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

	useEffect(() => () => clearTimeout(timer.current), [])

	async function copy() {
		try {
			await navigator.clipboard.writeText(value)
		} catch {
			// No clipboard access (plain http, old browser): select the text so Cmd/Ctrl+C works.
			const selection = window.getSelection()
			if (textRef.current && selection) selection.selectAllChildren(textRef.current)
			return
		}
		setCopied(true)
		clearTimeout(timer.current)
		timer.current = setTimeout(() => setCopied(false), COPIED_FOR_MS)
	}

	return (
		<button
			type="button"
			onClick={copy}
			aria-label={label}
			className={`flex h-14.5 w-[560px] max-w-full cursor-pointer items-center gap-3.5 rounded-[10px] border bg-surface py-0 pr-2.25 pl-5 text-left text-ink-body shadow-[var(--shadow-command)] transition-colors ${
				copied ? 'border-field-line-done' : 'border-field-line hover:border-field-line-hover'
			}`}
		>
			{prompt ? (
				<span className="font-mono text-[15.5px] text-accent-bright" aria-hidden>
					{prompt}
				</span>
			) : null}
			<span ref={textRef} className="flex-1 truncate font-mono text-[15px]">
				{value}
			</span>
			<span
				className={`flex h-10 items-center gap-1.75 rounded-[7px] px-3.5 text-sm font-medium transition-colors ${
					copied ? 'bg-success-bg text-success-fg' : 'bg-chip text-ink-body'
				}`}
			>
				{copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
				<span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
			</span>
		</button>
	)
}
