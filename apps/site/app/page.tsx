import { AppsSection } from '@/components/apps-section'
import { DevelopersSection } from '@/components/developers-section'
import { DomainsSection } from '@/components/domains-section'
import { Features } from '@/components/features'
import { GetStarted } from '@/components/get-started'
import { Hero } from '@/components/hero'
import { InboxSection } from '@/components/inbox-section'
import { McpSection } from '@/components/mcp-section'
import { ProductShot } from '@/components/product-shot'
import { ProjectsSection } from '@/components/projects-section'
import { SecuritySection } from '@/components/security-section'
import { SelfHost } from '@/components/self-host'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { Starfield } from '@/components/starfield'
import { WritingSection } from '@/components/writing-section'
import { brand, links, siteUrl } from '@/lib/site'

// Structured data for search engines: the app itself, free, on the web and macOS.
const jsonLd = {
	'@context': 'https://schema.org',
	'@type': 'SoftwareApplication',
	name: brand.name,
	description: brand.description,
	url: siteUrl,
	image: `${siteUrl}/opengraph-image`,
	applicationCategory: 'CommunicationApplication',
	applicationSubCategory: 'Email client',
	operatingSystem: 'Web, macOS, iOS, Android',
	license: 'https://opensource.org/licenses/MIT',
	isAccessibleForFree: true,
	offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
	featureList: [
		'Unified inbox across projects and mailboxes',
		'Per-mailbox access for team members',
		'Undo send, scheduled send, snooze and templates',
		'Domain health checks for MX, SPF, DKIM and DMARC',
		'Passkey or authenticator required for every account',
		'MCP server for AI apps with per-connection access',
		'API, webhooks and the mailroom-sdk package',
	],
	sameAs: [links.github, links.npm],
}

export default function HomePage() {
	return (
		<div className="relative overflow-x-clip bg-[radial-gradient(800px_400px_at_50%_0%,var(--color-hero-wash),transparent_70%)]">
			<script
				type="application/ld+json"
				// JSON.stringify output with "<" escaped, so no string in it can close the script tag.
				dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
			/>
			<Starfield />
			<SiteHeader />
			<main>
				<Hero />
				{/* The shot's negative top margin pulls this section up over the hero's buttons. It only holds
				    a picture, so it lets clicks and hovers through to them. */}
				<section aria-label="Product preview" className="pointer-events-none relative px-4 pb-2 sm:px-6 sm:pb-8">
					<ProductShot />
				</section>
				<Features />
				<InboxSection />
				<WritingSection />
				<ProjectsSection />
				<DomainsSection />
				<McpSection />
				<SecuritySection />
				<AppsSection />
				<DevelopersSection />
				<SelfHost />
				<GetStarted />
			</main>
			<SiteFooter />
		</div>
	)
}
