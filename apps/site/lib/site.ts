// Names, URLs and the words used in metadata, in one place.

/**
 * The site's public address, without a trailing slash. Read when building (the pages are static), so set
 * SITE_URL for `next build` and in the Docker build. The placeholder only keeps local builds working.
 */
export const siteUrl = (process.env.SITE_URL || 'https://mailroom.example.com').replace(/\/+$/, '')

const repo = 'ShiNxz/Mailroom'

export const brand = {
	name: 'Mailroom',
	tagline: 'Mail for every project, in one inbox',
	description:
		'Mailroom is a self-hosted mail client for running many brands, clients and domains from one place. Connect any IMAP mailbox, group mailboxes by project, give people access per mailbox, and let your apps and AI tools use the same mail.',
	license: 'MIT',
	/** The mark's gradient and the accent, as hex for places that can't read CSS (share card, manifest). */
	colors: { from: '#6b73fa', to: '#4d45d9', accent: '#5b5bf0' },
}

export const links = {
	github: `https://github.com/${repo}`,
	readme: `https://github.com/${repo}#readme`,
	selfHost: `https://github.com/${repo}#self-host`,
	macApp: `https://github.com/${repo}#mac-app`,
	sdk: `https://github.com/${repo}/tree/main/packages/sdk#readme`,
	npm: 'https://www.npmjs.com/package/mailroom-sdk',
	releases: `https://github.com/${repo}/releases`,
	license: `https://github.com/${repo}/blob/main/LICENSE`,
}

export const sdkInstall = 'npm install mailroom-sdk'

/**
 * The address AI apps connect to: your Mailroom's own address plus this path. Shown with a placeholder
 * host, since every install has its own.
 */
export const mcpPath = '/mcp'
export const mcpExampleUrl = `https://mail.example.com${mcpPath}`
