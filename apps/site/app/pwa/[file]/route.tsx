import { ImageResponse } from 'next/og'
import { MarkImage } from '@/lib/mark'

// The manifest's PNG icons (app/manifest.ts), drawn at build time. Maskable ones get cropped to a circle
// or squircle by the launcher, so their envelope stays inside the middle and the square is full.
const files: Record<string, { size: number; maskable: boolean }> = {
	'icon-192.png': { size: 192, maskable: false },
	'icon-512.png': { size: 512, maskable: false },
	'icon-512-maskable.png': { size: 512, maskable: true },
}

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
	return Object.keys(files).map(file => ({ file }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
	const spec = files[(await params).file]
	if (!spec) return new Response('Not found', { status: 404 })
	const { size, maskable } = spec
	return new ImageResponse(<MarkImage size={size} inset={maskable ? 0.4 : 0.5} radius={maskable ? 0 : 0.22} />, {
		width: size,
		height: size,
	})
}
