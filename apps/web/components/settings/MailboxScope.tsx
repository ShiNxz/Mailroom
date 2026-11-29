'use client'

import type { TokenScope } from '@mailroom/shared'
import { Checkbox, Description, Label, Radio, RadioGroup } from '@heroui/react'
import { useState } from 'react'
import { useBootstrap } from '@/lib/api'

// Which mailboxes an API token or a connected AI app reaches: all of yours, or the projects and
// mailboxes you pick.

export function useMailboxScope() {
	const [type, setType] = useState<'all' | 'selected'>('all')
	const [projectIds, setProjectIds] = useState<string[]>([])
	const [mailboxIds, setMailboxIds] = useState<string[]>([])
	const scope: TokenScope = type === 'all' ? { type: 'all' } : { type: 'selected', projectIds, mailboxIds }
	const empty = type === 'selected' && !projectIds.length && !mailboxIds.length
	return { type, setType, projectIds, setProjectIds, mailboxIds, setMailboxIds, scope, empty }
}

const toggle = (list: string[], id: string, on: boolean) => (on ? [...list, id] : list.filter(x => x !== id))

export function MailboxScope({
	state,
	allLabel = 'All my mailboxes',
}: {
	state: ReturnType<typeof useMailboxScope>
	allLabel?: string
}) {
	const { data: boot } = useBootstrap()
	const projects = boot?.projects ?? []
	return (
		<>
			<RadioGroup variant="secondary" value={state.type} onChange={v => state.setType(v as 'all' | 'selected')}>
				<Label>Mailboxes</Label>
				{/* Radio.Content is the clickable label: it wraps the control and the label */}
				<Radio value="all">
					<Radio.Content>
						<Radio.Control>
							<Radio.Indicator />
						</Radio.Control>
						<Label>{allLabel}</Label>
					</Radio.Content>
					<Description>Including ones you get access to later</Description>
				</Radio>
				<Radio value="selected">
					<Radio.Content>
						<Radio.Control>
							<Radio.Indicator />
						</Radio.Control>
						<Label>Only the projects or mailboxes I pick</Label>
					</Radio.Content>
				</Radio>
			</RadioGroup>

			{state.type === 'selected' && (
				<div className="flex max-h-64 flex-col gap-3 overflow-y-auto rounded-xl border border-separator p-3">
					{projects.map(p => {
						const whole = state.projectIds.includes(p.id)
						return (
							<div key={p.id} className="flex flex-col gap-1.5">
								<Checkbox
									variant="secondary"
									isSelected={whole}
									onChange={on => state.setProjectIds(l => toggle(l, p.id, on))}
								>
									<Checkbox.Content>
										<Checkbox.Control>
											<Checkbox.Indicator />
										</Checkbox.Control>
										<span className="inline-flex items-center gap-1.5 text-sm font-medium">
											<span className="size-2 rounded-[3px]" style={{ background: p.color }} />
											{p.name}
											<span className="font-normal text-muted">· every mailbox</span>
										</span>
									</Checkbox.Content>
								</Checkbox>
								<div className="flex flex-col gap-1 pl-6">
									{p.mailboxes.map(m => (
										<Checkbox
											variant="secondary"
											key={m.id}
											isSelected={whole || state.mailboxIds.includes(m.id)}
											isDisabled={whole}
											onChange={on => state.setMailboxIds(l => toggle(l, m.id, on))}
										>
											<Checkbox.Content>
												<Checkbox.Control>
													<Checkbox.Indicator />
												</Checkbox.Control>
												<span className="text-sm">{m.address}</span>
											</Checkbox.Content>
										</Checkbox>
									))}
								</div>
							</div>
						)
					})}
				</div>
			)}
		</>
	)
}
