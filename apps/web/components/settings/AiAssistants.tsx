'use client'

import type { TokenScope } from '@mailroom/shared'
import { Button } from '@heroui/react'
import { formatDistanceToNow } from 'date-fns'
import { Bot, ExternalLink, Unplug } from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import { toast } from 'sonner'
import useSWR from 'swr'
import { useBranding } from '@/components/Brand'
import { api, fetcher, useBootstrap } from '@/lib/api'
import { CodeBlock, CopyField } from './ApiTokens'
import { Section } from './Section'

// Settings > AI assistants: connect Claude, ChatGPT, Cursor and friends to Mailroom over MCP. The app is
// given one URL; it signs the person in through Mailroom's consent page (OAuth), so nobody copies a token.

type Access = 'read' | 'draft' | 'send'

interface Connection {
	id: string
	name: string
	uri: string | null
	access: Access
	scope: TokenScope
	createdAt: string
	lastUsedAt: string | null
}

const ACCESS_LABEL: Record<Access, string> = { read: 'Read only', draft: 'Read and drafts', send: 'Read and send' }

const SERVER = 'mailroom'

/** One-click links and commands for each app, from their own docs (the same formats Starsell and Seylo use). */
function setups(url: string, name: string) {
	const enc = encodeURIComponent
	const b64 = (s: string) => btoa(s)
	return {
		claude: `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=${enc(name)}&connectorUrl=${enc(url)}`,
		claudeOrg: `https://claude.ai/admin-settings/connectors?modal=add-custom-connector&connectorName=${enc(name)}&connectorUrl=${enc(url)}`,
		cursor: `cursor://anysphere.cursor-deeplink/mcp/install?name=${SERVER}&config=${enc(b64(JSON.stringify({ url })))}`,
		vscode: `https://vscode.dev/redirect/mcp/install?name=${SERVER}&config=${enc(JSON.stringify({ type: 'http', url }))}`,
		claudeCode: `claude mcp add --transport http --scope user ${SERVER} ${url}`,
		codex: `codex mcp add ${SERVER} --url ${url}\ncodex mcp login ${SERVER}`,
		gemini: `gemini mcp add --transport http ${SERVER} ${url}`,
		windsurf: JSON.stringify({ mcpServers: { [SERVER]: { serverUrl: url } } }, null, 2),
		json: JSON.stringify({ mcpServers: { [SERVER]: { type: 'http', url } } }, null, 2),
		remote: `npx mcp-remote ${url}`,
	}
}

const CLIENTS = [
	{ id: 'claude', label: 'Claude' },
	{ id: 'chatgpt', label: 'ChatGPT' },
	{ id: 'cursor', label: 'Cursor' },
	{ id: 'vscode', label: 'VS Code' },
	{ id: 'claudeCode', label: 'Claude Code' },
	{ id: 'codex', label: 'Codex' },
	{ id: 'gemini', label: 'Gemini CLI' },
	{ id: 'windsurf', label: 'Windsurf' },
	{ id: 'other', label: 'Other' },
] as const
type ClientId = (typeof CLIENTS)[number]['id']

const Hint = ({ children }: { children: ReactNode }) => <p className="text-sm text-muted">{children}</p>

function LinkButton({ href, children }: { href: string; children: ReactNode }) {
	return (
		<a
			href={href}
			target={href.startsWith('http') ? '_blank' : undefined}
			rel="noopener noreferrer"
			className="inline-flex h-9 w-fit items-center gap-2 rounded-xl bg-accent px-4 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
		>
			{children}
			<ExternalLink className="size-3.5" />
		</a>
	)
}

function Steps({ items }: { items: ReactNode[] }) {
	return (
		<ol className="flex list-decimal flex-col gap-1.5 pl-5 text-sm">
			{items.map((s, i) => (
				<li key={i}>{s}</li>
			))}
		</ol>
	)
}

function Setup({ client, url, name }: { client: ClientId; url: string; name: string }) {
	const s = setups(url, name)
	switch (client) {
		case 'claude':
			return (
				<>
					<LinkButton href={s.claude}>Add to Claude</LinkButton>
					<Hint>
						Opens Claude's connector settings with {name} filled in. Click Add, then Connect, and approve in {name}.
						Works in Claude on the web, desktop and phone.
					</Hint>
					<Hint>
						On a Team or Enterprise plan an owner adds it once,{' '}
						<a href={s.claudeOrg} target="_blank" rel="noopener noreferrer" className="text-accent underline">
							in organization settings
						</a>
						, then everyone connects their own account.
					</Hint>
				</>
			)
		case 'chatgpt':
			return (
				<>
					<Steps
						items={[
							'In ChatGPT, open Settings > Apps & Connectors > Advanced settings and turn on Developer mode.',
							'Back in Apps & Connectors, click Create.',
							<>Name it {name}, paste the server URL above, and pick OAuth for authentication.</>,
							`Click Create, then approve in ${name}.`,
						]}
					/>
					<Hint>The menus differ a little between ChatGPT plans.</Hint>
				</>
			)
		case 'cursor':
			return (
				<>
					<LinkButton href={s.cursor}>Add to Cursor</LinkButton>
					<Hint>
						Cursor asks to install {SERVER}. Then click Connect next to it in Cursor's MCP settings and approve in{' '}
						{name}.
					</Hint>
				</>
			)
		case 'vscode':
			return (
				<>
					<LinkButton href={s.vscode}>Add to VS Code</LinkButton>
					<Hint>
						VS Code asks to install {SERVER}. Start it from the MCP servers list and approve in {name} when it asks.
					</Hint>
				</>
			)
		case 'claudeCode':
			return (
				<>
					<CodeBlock label="Run in a terminal" what="Command" value={s.claudeCode} />
					<Hint>Then run /mcp in Claude Code, pick {SERVER} and sign in.</Hint>
				</>
			)
		case 'codex':
			return (
				<>
					<CodeBlock label="Run in a terminal" what="Commands" value={s.codex} />
					<Hint>The login command opens {name} in your browser to approve.</Hint>
				</>
			)
		case 'gemini':
			return (
				<>
					<CodeBlock label="Run in a terminal" what="Command" value={s.gemini} />
					<Hint>Gemini CLI opens {name} in your browser to sign in the first time it uses it.</Hint>
				</>
			)
		case 'windsurf':
			return (
				<>
					<CodeBlock label="Add to ~/.codeium/windsurf/mcp_config.json" what="Config" value={s.windsurf} />
					<Hint>Then refresh Windsurf's MCP servers and approve in {name} when it asks.</Hint>
				</>
			)
		case 'other':
			return (
				<>
					<Hint>
						Any app that speaks MCP over HTTP with OAuth works with the server URL alone: it finds the sign-in by
						itself.
					</Hint>
					<CodeBlock label="Config file" what="Config" value={s.json} />
					<CodeBlock label="Apps that only run local servers" what="Command" value={s.remote} />
					<Hint>
						Apps without OAuth can send an API token from API tokens as{' '}
						<code className="font-mono text-xs">Authorization: Bearer mr_...</code>. It works with that token's own
						access.
					</Hint>
				</>
			)
	}
}

function ConnectApp({ url }: { url: string }) {
	const branding = useBranding()
	const [client, setClient] = useState<ClientId>('claude')
	return (
		<Section
			title="Connect an app"
			description="Pick the AI app you use. You choose what it may do when you approve it."
		>
			<CopyField label="Server URL" value={url} />
			<div role="tablist" aria-label="AI app" className="flex flex-wrap gap-1.5">
				{CLIENTS.map(c => (
					<button
						key={c.id}
						type="button"
						role="tab"
						aria-selected={client === c.id}
						onClick={() => setClient(c.id)}
						className={`h-8 rounded-full px-3 text-sm transition-colors ${
							client === c.id
								? 'bg-accent/12 font-medium text-foreground'
								: 'bg-surface-secondary text-muted hover:text-foreground'
						}`}
					>
						{c.label}
					</button>
				))}
			</div>
			<div role="tabpanel" className="flex flex-col gap-3">
				<Setup client={client} url={url} name={branding.name} />
			</div>
		</Section>
	)
}

function Connections() {
	const { data, mutate } = useSWR<{ connections: Connection[] }>('/mcp/connections', fetcher, {
		refreshInterval: 30_000,
	})
	const { data: boot } = useBootstrap()
	const [confirm, setConfirm] = useState<string | null>(null)
	const projects = boot?.projects ?? []
	const scopeText = (scope: TokenScope) =>
		scope.type === 'all'
			? 'All your mailboxes'
			: [
					...scope.projectIds.map(id => projects.find(p => p.id === id)?.name),
					...scope.mailboxIds.map(id => projects.flatMap(p => p.mailboxes).find(m => m.id === id)?.address),
				]
					.filter(Boolean)
					.join(', ') || 'No mailboxes'

	const disconnect = async (c: Connection) => {
		try {
			await api(`/mcp/connections/${c.id}`, { method: 'DELETE' })
			toast.success(`${c.name} disconnected`)
			void mutate()
		} catch (err) {
			toast.error((err as Error).message)
		} finally {
			setConfirm(null)
		}
	}

	const list = data?.connections ?? []
	return (
		<Section
			title="Connected apps"
			description="Each app reaches only what you chose for it. Disconnecting takes effect on its next request."
		>
			{!data ? null : list.length === 0 ? (
				<p className="text-sm text-muted">No apps connected yet.</p>
			) : (
				<ul className="flex flex-col divide-y divide-separator">
					{list.map(c => (
						<li key={c.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
							<Bot className="size-5 shrink-0 text-muted" />
							<div className="min-w-0 flex-1">
								<div className="flex items-center gap-2">
									<span className="truncate text-sm font-medium">{c.name}</span>
									<span
										className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
											c.access === 'send' ? 'bg-warning/15 text-warning' : 'bg-default text-muted'
										}`}
									>
										{ACCESS_LABEL[c.access]}
									</span>
								</div>
								<div className="truncate text-xs text-muted">
									{scopeText(c.scope)} · connected {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
									{c.lastUsedAt
										? ` · used ${formatDistanceToNow(new Date(c.lastUsedAt), { addSuffix: true })}`
										: ' · not used yet'}
								</div>
							</div>
							{confirm === c.id ? (
								<div className="flex shrink-0 gap-1.5">
									<Button size="sm" variant="ghost" onPress={() => setConfirm(null)}>
										Keep
									</Button>
									<Button size="sm" variant="danger" onPress={() => void disconnect(c)}>
										Disconnect
									</Button>
								</div>
							) : (
								<Button size="sm" variant="ghost" onPress={() => setConfirm(c.id)}>
									<Unplug className="size-3.5" /> Disconnect
								</Button>
							)}
						</li>
					))}
				</ul>
			)}
		</Section>
	)
}

export function AiAssistants() {
	const [url, setUrl] = useState('')
	useEffect(() => setUrl(`${window.location.origin}/api/mcp`), [])
	return (
		<>
			{url && <ConnectApp url={url} />}
			<Connections />
		</>
	)
}
