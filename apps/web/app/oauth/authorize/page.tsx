'use client'

import { Button, Card, Description, Label, Radio, RadioGroup } from '@heroui/react'
import { Bot, ExternalLink, TriangleAlert } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { BrandMark, useBranding, useBrandingInDocument } from '@/components/Brand'
import { ErrorNote } from '@/components/security/parts'
import { MailboxScope, useMailboxScope } from '@/components/settings/MailboxScope'
import { Loading } from '@/components/ui'
import { api, useMe } from '@/lib/api'

// An AI app (Claude, ChatGPT, Cursor...) connecting over MCP sends the person here. Signed in (with their
// passkey or code), they see which app is asking, choose what it may do and which mailboxes it sees, and
// go back to the app, which gets its own token. See apps/server/src/mcp/oauth.ts.

type Access = 'read' | 'draft' | 'send'

const ACCESS: { id: Access; label: string; description: string }[] = [
	{ id: 'read', label: 'Read only', description: "Search and read mail. It can't change or send anything." },
	{
		id: 'draft',
		label: 'Read and write drafts',
		description: 'Also mark read, star, archive, and write drafts that you send yourself.',
	},
	{
		id: 'send',
		label: 'Read and send',
		description: 'Also send and reply. Sends wait in the outbox for your undo time, so you can stop them.',
	},
]

const PARAMS = [
	'client_id',
	'redirect_uri',
	'response_type',
	'code_challenge',
	'code_challenge_method',
	'state',
	'scope',
	'resource',
	'prompt',
] as const

interface AppRequest {
	client: { id: string; name: string; uri: string | null; approvedBefore: boolean }
	returnsTo: string
}

function Consent() {
	const router = useRouter()
	const search = useSearchParams()
	const branding = useBranding()
	useBrandingInDocument(branding, 'Connect an app')
	const { data: me, error: meError } = useMe()
	const [request, setRequest] = useState<AppRequest | null>(null)
	const [error, setError] = useState<string | null>(null)
	const [access, setAccess] = useState<Access>('draft')
	const scope = useMailboxScope()
	const [busy, setBusy] = useState<'approve' | 'deny' | null>(null)

	const params = Object.fromEntries(PARAMS.flatMap(k => (search.get(k) !== null ? [[k, search.get(k)!]] : [])))
	const here = `/oauth/authorize?${search.toString()}`

	useEffect(() => {
		if (meError) router.replace(`/login?next=${encodeURIComponent(here)}`)
		else if (me && !me.security.verified) router.replace(`/security/setup?next=${encodeURIComponent(here)}`)
	}, [me, meError])

	useEffect(() => {
		if (!me?.security.verified) return
		api<AppRequest>(`/oauth/request?${new URLSearchParams(params)}`)
			.then(setRequest)
			.catch(err => setError((err as Error).message))
	}, [me?.security.verified])

	const answer = async (approve: boolean) => {
		setBusy(approve ? 'approve' : 'deny')
		setError(null)
		try {
			const { url } = await api<{ url: string }>('/oauth/consent', {
				body: { params, approve, access, scope: scope.scope },
			})
			// Back to the app: a web page, or a desktop app's own link (cursor://, http://127.0.0.1)
			window.location.assign(url)
		} catch (err) {
			setError((err as Error).message)
			setBusy(null)
		}
	}

	if (!me?.security.verified) return <Loading />

	return (
		<main className="flex min-h-dvh items-center justify-center bg-background p-4">
			<Card className="w-full max-w-md">
				<Card.Header className="items-center gap-3 text-center">
					<BrandMark branding={branding} size={44} />
					<Card.Title className="text-xl">{request ? `Connect ${request.client.name}` : 'Connect an app'}</Card.Title>
					<Card.Description>Signed in as {me.user.email}</Card.Description>
				</Card.Header>
				<Card.Content className="flex flex-col gap-5">
					{!request ? (
						error ? (
							<ErrorNote>{error}</ErrorNote>
						) : (
							<Loading />
						)
					) : (
						<>
							<div className="flex flex-col gap-2 rounded-xl bg-surface-secondary p-3">
								<div className="flex items-center gap-3">
									<Bot className="size-6 shrink-0 text-muted" />
									<div className="min-w-0">
										<div className="truncate text-sm font-medium">{request.client.name}</div>
										<div className="text-xs text-muted">wants to use your mail in {branding.name}</div>
									</div>
								</div>
								<div className="flex items-start gap-1.5 text-xs text-muted">
									<ExternalLink className="mt-0.5 size-3.5 shrink-0" />
									<span>
										After you answer, you go back to{' '}
										<span className="font-medium text-foreground">{request.returnsTo}</span>
									</span>
								</div>
								{!request.client.approvedBefore && (
									<div className="flex items-start gap-1.5 text-xs text-warning">
										<TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
										<span>This app named itself. Only connect it if you just started this from the app yourself.</span>
									</div>
								)}
							</div>

							<RadioGroup variant="secondary" value={access} onChange={v => setAccess(v as Access)}>
								<Label>It can</Label>
								{ACCESS.map(a => (
									<Radio key={a.id} value={a.id}>
										<Radio.Content>
											<Radio.Control>
												<Radio.Indicator />
											</Radio.Control>
											<Label>{a.label}</Label>
										</Radio.Content>
										<Description>{a.description}</Description>
									</Radio>
								))}
							</RadioGroup>

							<div className="flex flex-col gap-3">
								<MailboxScope state={scope} allLabel="All mailboxes I can use" />
							</div>

							<p className="text-xs text-muted">You can disconnect it any time in Settings, under AI assistants.</p>
							{error && <ErrorNote>{error}</ErrorNote>}
							<div className="flex gap-2">
								<Button
									variant="secondary"
									className="flex-1"
									onPress={() => void answer(false)}
									isPending={busy === 'deny'}
									isDisabled={!!busy}
								>
									Cancel
								</Button>
								<Button
									className="flex-1"
									onPress={() => void answer(true)}
									isPending={busy === 'approve'}
									isDisabled={!!busy || scope.empty}
								>
									Connect
								</Button>
							</div>
						</>
					)}
				</Card.Content>
			</Card>
		</main>
	)
}

export default function AuthorizePage() {
	return (
		<Suspense>
			<Consent />
		</Suspense>
	)
}
