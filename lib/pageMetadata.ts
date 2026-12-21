import type { Metadata } from 'next'

/** Title, description, address and link preview of a page. */
export function pageMetadata(
	path: string,
	title: string,
	description: string,
): Metadata {
	const url = `https://gdgvitpune.com${path}`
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
			images: ['/media/hero-poster.jpg'],
		},
		twitter: {
			card: 'summary_large_image',
			title: `${title} | GDG VIT Pune`,
			description,
			images: ['/media/hero-poster.jpg'],
		},
	}
}
