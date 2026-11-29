import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import type { ReactNode } from 'react'
import { brand, links, siteUrl } from '@/lib/site'
import { pinnedThemeColor, themeColors, themePinAttribute, themeStorageKey } from '@/lib/theme'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' })

const title = `${brand.name} - ${brand.tagline}`

export const metadata: Metadata = {
	metadataBase: new URL(siteUrl),
	title: { default: title, template: `%s - ${brand.name}` },
	description: brand.description,
	applicationName: brand.name,
	keywords: [
		'self-hosted email client',
		'IMAP client',
		'shared inbox',
		'multi-domain email',
		'email for agencies',
		'MCP email server',
		'email API',
		'open source',
	],
	authors: [{ name: 'ShiNxz', url: links.github }],
	creator: 'ShiNxz',
	category: 'Email',
	alternates: { canonical: '/' },
	robots: { index: true, follow: true },
	openGraph: {
		type: 'website',
		siteName: brand.name,
		url: '/',
		locale: 'en_US',
		title,
		description: brand.description,
	},
	twitter: { card: 'summary_large_image', title, description: brand.description },
	formatDetection: { telephone: false, email: false, address: false },
}

export const viewport: Viewport = {
	themeColor: [
		{ media: '(prefers-color-scheme: light)', color: themeColors.light },
		{ media: '(prefers-color-scheme: dark)', color: themeColors.dark },
	],
	colorScheme: 'dark light',
}

const json = JSON.stringify

// Runs before the first paint. A theme chosen with the toggle (components/theme-toggle.tsx) goes on
// <html> as a class, so the page never flashes the system theme first, and gets a theme-color of its own
// (lib/theme.ts) so the browser's chrome matches the page, not the system. Without a saved choice, or
// without JavaScript, there is no class and globals.css follows prefers-color-scheme.
const themeScript = `(function(){var d=document,t=null;
try{t=localStorage.getItem(${json(themeStorageKey)})}catch(e){}
if(t!=="light"&&t!=="dark")return;
d.documentElement.classList.add(t);
try{var m=d.createElement("meta"),f=d.querySelector('meta[name="theme-color"]');m.name="theme-color";m.content=t==="dark"?${json(pinnedThemeColor('dark'))}:${json(pinnedThemeColor('light'))};m.setAttribute(${json(themePinAttribute)},"");f?f.parentNode.insertBefore(m,f):d.head.appendChild(m)}catch(e){}})()`

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		// The class on <html> is set by the script above before React hydrates, so it can differ.
		<html lang="en" className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
			<head>
				<script dangerouslySetInnerHTML={{ __html: themeScript }} />
			</head>
			<body>{children}</body>
		</html>
	)
}
