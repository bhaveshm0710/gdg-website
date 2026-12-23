import { SITE_URL } from '@/lib/site'

/** Projects built by the chapter. Add one entry per project; leave demo out if it is not live. */
export type Project = {
	name: string
	description: string
	tech: string[]
	github: string
	demo?: string
}

export const projects: Project[] = [
	{
		name: 'GDG VIT Pune website',
		description:
			'This site: events, team, the newsletter and the arcade.',
		tech: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'GSAP', 'Firebase'],
		github: 'https://github.com/gdgvitpune/gdg-website',
		demo: SITE_URL,
	},
	{
		name: 'daily-bread',
		description: 'A TypeScript web app the chapter started in May 2026.',
		tech: ['TypeScript'],
		github: 'https://github.com/gdgvitpune/daily-bread',
	},
]
