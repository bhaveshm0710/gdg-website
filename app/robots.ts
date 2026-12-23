import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

/** Everyone may read the site, and here is the list of its pages. */
export default function robots(): MetadataRoute.Robots {
	return {
		rules: { userAgent: '*', allow: '/' },
		sitemap: `${SITE_URL}/sitemap.xml`,
	}
}
