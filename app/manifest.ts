import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: 'GDG VIT Pune',
		short_name: 'GDG VIT Pune',
		description:
			'Events, projects and community of Google Developer Groups, VIT Pune.',
		start_url: '/',
		display: 'standalone',
		background_color: '#000000',
		theme_color: '#000000',
		icons: [
			{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
			{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
			{
				src: '/icons/icon-maskable-512.png',
				sizes: '512x512',
				type: 'image/png',
				purpose: 'maskable',
			},
		],
		shortcuts: [
			{ name: 'Play the arcade', url: '/arcade' },
			{ name: 'Newsletter', url: '/newsletter' },
		],
	}
}
