import path from 'node:path'
import type { NextConfig } from 'next'

// The monorepo root: one bun.lock and node_modules for every app. The Docker image's standalone build
// traces from there.
const root = path.join(__dirname, '../..')

// Canonical URLs, the sitemap and the share cards are built into the static pages, so SITE_URL has to be
// set when building, not only when running. lib/site.ts falls back to a placeholder without it.
if (process.argv.includes('build') && !process.env.SITE_URL)
	console.warn('\n  SITE_URL is not set: canonical URLs and the sitemap point at the placeholder domain.\n')

const config: NextConfig = {
	reactStrictMode: true,
	poweredByHeader: false,
	// apps/site/Dockerfile sets NEXT_OUTPUT=standalone and runs the standalone server.js.
	...(process.env.NEXT_OUTPUT === 'standalone' ? { output: 'standalone' as const, outputFileTracingRoot: root } : {}),
	turbopack: { root },
	async headers() {
		return [
			{
				source: '/:path*',
				headers: [
					{ key: 'X-Frame-Options', value: 'DENY' },
					{ key: 'X-Content-Type-Options', value: 'nosniff' },
					{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
				],
			},
		]
	},
}

export default config
