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
import { CHAPTER_PAGE } from '@/data/events'
import {
	COLLEGE,
	SITE_DESCRIPTION,
	SITE_NAME,
	SITE_TITLE,
	SITE_URL,
} from '@/lib/site'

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
	metadataBase: new URL(SITE_URL),
	title: {
		default: SITE_TITLE,
		template: '%s | GDG VIT Pune',
	},
	description: SITE_DESCRIPTION,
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
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		type: 'website',
		siteName: SITE_NAME,
		images: ['/media/hero-poster.jpg'],
	},
	twitter: {
		card: 'summary_large_image',
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		images: ['/media/hero-poster.jpg'],
	},
}

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	// Who we are, in the form search engines read. The accounts in sameAs are ours.
	const organizationId = `${SITE_URL}/#organization`
	const organizationJsonLd = {
		'@context': 'https://schema.org',
		'@type': 'Organization',
		'@id': organizationId,
		name: SITE_NAME,
		alternateName: [
			'Google Developer Groups - VIT Pune',
			'GDG on Campus VIT Pune',
			'GDGoC VIT Pune',
			'GDG on Campus Vishwakarma Institute of Technology - Pune, India',
		],
		description: SITE_DESCRIPTION,
		url: `${SITE_URL}/`,
		logo: `${SITE_URL}/icons/icon-512.png`,
		email: 'gdg@vit.edu',
		address: {
			'@type': 'PostalAddress',
			addressLocality: 'Pune',
			addressRegion: 'Maharashtra',
			addressCountry: 'IN',
		},
		parentOrganization: {
			'@type': 'CollegeOrUniversity',
			name: COLLEGE,
			url: 'https://www.vit.edu/',
		},
		sameAs: [
			CHAPTER_PAGE,
			'https://www.linkedin.com/company/gdgvitpune',
			'https://www.instagram.com/gdg.vitpune/',
			'https://github.com/gdgvitpune',
			'https://x.com/gdscvitpune',
		],
	}

	// The name Google shows above our links
	const websiteJsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: SITE_NAME,
		alternateName: 'Google Developer Groups - VIT Pune',
		url: `${SITE_URL}/`,
		publisher: { '@id': organizationId },
	}

	const kabirJsonLd = {
		'@context': 'https://schema.org',
		'@type': 'Person',
		name: 'Kabir Khanuja',
		jobTitle: 'Organizer',
		sameAs: [
			'https://linkedin.com/in/kabirkhanuja',
			'https://github.com/KabirKhanuja',
			'https://www.instagram.com/kabirkhanuja/',
		],
		worksFor: { '@id': organizationId },
	}

	const adityaJsonLd = {
		'@context': 'https://schema.org',
		'@type': 'Person',
		name: 'Aditya Bhattacharya',
		jobTitle: 'Co-Lead',
		sameAs: [
			'https://www.linkedin.com/in/aditya-bhattacharya-software-developer/',
			'https://github.com/AdityaBhattacharya1',
			'https://www.instagram.com/_aditya.bhattacharya_/',
		],
		worksFor: { '@id': organizationId },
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
						__html: JSON.stringify(websiteJsonLd),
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
