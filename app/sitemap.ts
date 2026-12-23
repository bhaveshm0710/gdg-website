import type { MetadataRoute } from 'next'
import { CTF_PAGE } from '@/data/ctf'
import { newsletters } from '@/data/newsletters'
import { SITE_URL } from '@/lib/site'

const pages = [
	'',
	CTF_PAGE,
	'/arcade',
	'/newsletter',
	'/join',
	'/boarding-pass',
	'/patches',
	'/verify',
]

export default function sitemap(): MetadataRoute.Sitemap {
	return [
		...pages,
		...newsletters.map((newsletter) => `/newsletter/${newsletter.slug}`),
	].map((path) => ({ url: `${SITE_URL}${path}` }))
}
