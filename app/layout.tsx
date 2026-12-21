import type { Metadata, Viewport } from 'next'
import {
	Geist,
	Geist_Mono,
	Jersey_10,
	Open_Sans,
	Press_Start_2P,
} from 'next/font/google'
import './globals.css'
import 'lenis/dist/lenis.css'
import { Partytown } from '@qwik.dev/partytown/react'
import RouteTracker from '@/components/RouteTracker'
import SmoothScroll from '@/components/SmoothScroll'
import { TerminalHost } from '@/components/TerminalHost'
import { PwaSetup } from '@/components/PwaSetup'

const geistSans = Geist({
	variable: '--font-geist-sans',
	subsets: ['latin'],
})

const geistMono = Geist_Mono({
	variable: '--font-geist-mono',
	subsets: ['latin'],
})

const pressStart = Press_Start_2P({
	variable: '--font-press-start',
	weight: '400',
	subsets: ['latin'],
})

// Pixel headings and plain text, like our printed newsletter
const jersey = Jersey_10({
	variable: '--font-pixel-face',
	weight: '400',
	subsets: ['latin'],
	preload: false,
})

const openSans = Open_Sans({
	variable: '--font-open-sans',
	subsets: ['latin'],
	preload: false,
})

export const viewport: Viewport = {
	themeColor: '#000000',
}

export const metadata: Metadata = {
	metadataBase: new URL('https://gdgvitpune.com'),
	title: {
		default: 'Google Developer Groups - VIT Pune',
		template: '%s | GDG VIT Pune',
	},
	description:
		'Official website of Google Developer Groups (GDG) VIT Pune — events, projects, and community.',
	keywords: [
		'GDG VIT Pune',
		'Google Developer Groups VIT Pune',
		'GDG',
		'Google Developer Groups',
		'VIT Pune',
		'Google developer community',
		'Kabir Khanuja',
		'Kabir Khanuja GDG', // shameless self promo (wrote it to abstract, kisi ko nahi dikh rha)
		'Kabir Khanuja VIT Pune', // shameless self promo (wrote it to abstract, kisi ko nahi dikh rha)
		'Aditya Bhattacharya VIT GDG',
		'Aditya Bhattacharya', // baap baap hota hai (aap ganje ho rahe ho papa)
	],
	authors: [
		{ name: 'GDG VIT Pune' },
		{ name: 'Aditya Bhattacharya' },
		{ name: 'Smrutikant Parida' },
		{ name: 'Vedant Chandore' },
		{ name: 'Rachit Ingole' },
		{ name: 'Kabir Khanuja' },
	],
	creator: 'GDG VIT Pune',
	publisher: 'GDG VIT Pune',
	category: 'Technology',
	icons: { apple: '/icons/apple-touch-icon.png' },
	robots: {
		index: true,
		follow: true,
		googleBot: {
			index: true,
			follow: true,
			'max-snippet': -1,
			'max-image-preview': 'large',
			'max-video-preview': -1,
		},
	},
	openGraph: {
		title: 'Google Developer Groups - VIT Pune',
		description:
			'Official website of Google Developer Groups (GDG) VIT Pune — events, projects, and community.',
		type: 'website',
		siteName: 'GDG VIT Pune',
		images: ['/media/hero-poster.jpg'],
	},
	twitter: {
		card: 'summary_large_image',
		title: 'Google Developer Groups - VIT Pune',
		description:
			'Official website of Google Developer Groups (GDG) VIT Pune — events, projects, and community.',
		images: ['/media/hero-poster.jpg'],
	},
	alternates: {
		canonical: 'https://gdgvitpune.com',
	},
}

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL
	const siteUrl = rawSiteUrl?.startsWith('http') ? rawSiteUrl : undefined

	const organizationJsonLd = {
		'@context': 'https://schema.org',
		'@type': 'Organization',
		name: 'Google Developer Groups - VIT Pune',
		alternateName: 'GDG VIT Pune',
		url: siteUrl,
	}

	const kabirJsonLd = {
		'@context': 'https://schema.org',
		'@type': 'Person',
		name: 'Kabir Khanuja',
		jobTitle: 'Organizer',
		url: siteUrl,
		sameAs: [
			'https://linkedin.com/in/kabirkhanuja',
			'https://github.com/KabirKhanuja',
			'https://www.instagram.com/kabirkhanuja/',
		],
		worksFor: {
			'@type': 'Organization',
			name: 'Google Developer Groups - VIT Pune',
		},
	}

	const adityaJsonLd = {
		'@context': 'https://schema.org',
		'@type': 'Person',
		name: 'Aditya Bhattacharya',
		jobTitle: 'Co-Lead',
		url: siteUrl,
		sameAs: [
			'https://www.linkedin.com/in/aditya-bhattacharya-software-developer/',
			'https://github.com/AdityaBhattacharya1',
			'https://www.instagram.com/_aditya.bhattacharya_/',
		],
		worksFor: {
			'@type': 'Organization',
			name: 'Google Developer Groups - VIT Pune',
		},
	}

	return (
		<html lang="en">
			<head>
				<Partytown debug={false} forward={['dataLayer.push']} />

				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: JSON.stringify(organizationJsonLd),
					}}
				/>
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: JSON.stringify(kabirJsonLd),
					}}
				/>
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: JSON.stringify(adityaJsonLd),
					}}
				/>
				<meta
					name="google-site-verification"
					content="nnNwKRZ6aA-BqKjqGj18UlS6Ro0C6uVkhRkUJ-4WP6Q"
				/>
			</head>
			<body
				className={`${geistSans.variable} ${geistMono.variable} ${pressStart.variable} ${jersey.variable} ${openSans.variable} antialiased`}
			>
				<RouteTracker />
				<SmoothScroll />
				{children}
				<TerminalHost />
				<PwaSetup />
			</body>
			<script
				src="https://beamanalytics.b-cdn.net/beam.min.js"
				data-token="906f8a55-d563-41ba-87fe-ad8cedd43f5f"
				async
				type="text/partytown"
			></script>
		</html>
	)
}
