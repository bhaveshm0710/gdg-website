import { pageMetadata } from '@/lib/pageMetadata'

export const metadata = {
	...pageMetadata(
		'/newsletter',
		'Tech Newsletter, All Editions',
		'Every edition of the GDG VIT Pune newsletter, and how to subscribe.',
	),
	// a plain title here would stop the edition pages from getting the suffix
	title: {
		default: 'Tech Newsletter, All Editions',
		template: '%s | GDG VIT Pune',
	},
}

export default function NewsletterLayout({
	children,
}: {
	children: React.ReactNode
}) {
	return children
}
