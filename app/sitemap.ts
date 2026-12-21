import type { MetadataRoute } from 'next'
import { newsletters } from '@/data/newsletters'

const pages = ['', '/arcade', '/newsletter', '/join', '/patches', '/verify']

export default function sitemap(): MetadataRoute.Sitemap {
	return [
		...pages,
		...newsletters.map((newsletter) => `/newsletter/${newsletter.slug}`),
	].map((path) => ({ url: `https://gdgvitpune.com${path}` }))
}
