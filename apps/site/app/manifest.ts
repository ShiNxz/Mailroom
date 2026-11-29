import type { MetadataRoute } from 'next'
import { brand } from '@/lib/site'
import { themeColors } from '@/lib/theme'

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: brand.name,
		short_name: brand.name,
		description: brand.description,
		start_url: '/',
		display: 'browser',
		background_color: themeColors.dark,
		theme_color: themeColors.dark,
		icons: [
			{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
			{ src: '/pwa/icon-192.png', sizes: '192x192', type: 'image/png' },
			{ src: '/pwa/icon-512.png', sizes: '512x512', type: 'image/png' },
			{ src: '/pwa/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
		],
	}
}
