import { ImageResponse } from 'next/og'
import { MarkImage } from '@/lib/mark'
import { brand } from '@/lib/site'

// The share card for links to the site (chat apps, X, LinkedIn): the mark, the name, the tagline and a
// line on what it is. Built once at build time.
export const alt = `${brand.name}: ${brand.tagline}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
	return new ImageResponse(
		<div
			style={{
				width: '100%',
				height: '100%',
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'space-between',
				padding: '84px 96px',
				background: 'radial-gradient(900px 480px at 85% 0%, rgba(91, 91, 240, 0.35), rgba(11, 11, 18, 0) 70%), #0b0b12',
				color: '#f5f5fa',
			}}
		>
			<div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
				<MarkImage size={104} />
				<span style={{ fontSize: 76, fontWeight: 700, letterSpacing: '-0.02em' }}>{brand.name}</span>
			</div>
			<div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
				<span style={{ fontSize: 64, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
					Mail for every project, in one inbox.
				</span>
				<span style={{ fontSize: 30, color: '#a9abc4', lineHeight: 1.4, maxWidth: 1000 }}>
					Self-hosted and open source. Projects, per-mailbox access, domain health, an API and MCP for your AI apps.
				</span>
			</div>
		</div>,
		size,
	)
}
