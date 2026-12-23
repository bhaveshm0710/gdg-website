import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'

/** Title, description, address and link preview of a page. */
export function pageMetadata(
	path: string,
	title: string,
	description: string,
	image = '/media/hero-poster.jpg',
): Metadata {
	const url = `${SITE_URL}${path}`
	return {
		title,
		description,
		alternates: { canonical: url },
		openGraph: {
			title: `${title} | GDG VIT Pune`,
			description,
			url,
			type: 'website',
			siteName: 'GDG VIT Pune',
			images: [image],
		},
		twitter: {
			card: 'summary_large_image',
			title: `${title} | GDG VIT Pune`,
			description,
			images: [image],
		},
	}
}
