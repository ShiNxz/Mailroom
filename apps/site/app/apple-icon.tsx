import { ImageResponse } from 'next/og'
import { MarkImage } from '@/lib/mark'

// The iPhone and iPad home screen icon. iOS rounds the corners itself, so it is a full square.
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
	return new ImageResponse(<MarkImage size={180} inset={0.46} radius={0} />, size)
}
