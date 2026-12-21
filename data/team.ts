/**
 * The core team. Update only this file when the team changes; the design stays the same.
 *
 * New members come from the Google Form (name, role, domain, photo, LinkedIn, one-line intro):
 *   1. Resize the photo to about 760 px wide, save it as .webp in public/team/.
 *   2. Add one entry to coreTeam.members. The site groups people by `domain` by itself.
 * When a team finishes its year, move its entries to pastTeam so their work stays credited.
 */

export const DOMAINS = {
	leads: 'Chapter Leads',
	cloud: 'Cloud',
	aiml: 'Artificial Intelligence & Machine Learning',
	web: 'Web Development',
	app: 'App Development',
	web3: 'Web3',
	multimedia: 'Multimedia',
	content: 'Content Creation',
	execution: 'Execution',
	finance: 'Finance & Sponsorship',
	outreach: 'Publicity & Outreach',
} as const

export type Domain = keyof typeof DOMAINS

export type TeamMember = {
	name: string
	role: string
	domain: Domain
	image: string
	hoverImage?: string
	linkedin?: string
	intro?: string // one line, shown on the card when filled in
}

export const coreTeam: { term: string; members: TeamMember[] } = {
	term: '2026-27',
	// Taken from the chapter page on gdg.community.dev. Domain heads arrive from the form.
	members: [
		{
			name: 'Alesha Mulla',
			role: 'Organizer',
			domain: 'leads',
			image: '/team/Alesha.webp',
		},
		{
			name: 'Kabir Khanuja',
			role: 'Organizer',
			domain: 'leads',
			image: '/team/kabirkhanuja.webp',
			hoverImage: '/team/kabirkhanuja2.webp',
			linkedin: 'https://linkedin.com/in/kabirkhanuja',
		},
		{
			name: 'Kartik Chavan',
			role: 'Community Advisor',
			domain: 'leads',
			image: '/team/Kartik.webp',
		},
	],
}

export const pastTeam: { term: string; members: TeamMember[] } = {
	term: '2025-26',
	members: [
		{
			name: 'Aditya Bhattacharya',
			role: 'Co-Lead',
			domain: 'leads',
			image: '/team/AB4.webp',
			hoverImage: '/team/AB7.webp',
			linkedin:
				'https://www.linkedin.com/in/aditya-bhattacharya-software-developer/',
		},
		{ name: 'Kartik Chavan', role: 'Organizer', domain: 'leads', image: '/team/Kartik.webp' },
		{ name: 'Aparna Nimishakavi', role: 'Co-Lead', domain: 'leads', image: '/team/aparna.webp' },
		{ name: 'Orison', role: 'Head', domain: 'cloud', image: '/team/Orison.webp' },
		{
			name: 'Kabir',
			role: 'Co-Head',
			domain: 'cloud',
			image: '/team/kabirkhanuja.webp',
			linkedin: 'https://linkedin.com/in/kabirkhanuja',
		},
		{ name: 'Sarvadnya', role: 'Head', domain: 'aiml', image: '/team/S.webp' },
		{ name: 'Mahendrakumar', role: 'Co-Head', domain: 'aiml', image: '/team/M.webp' },
		{ name: 'Pallav', role: 'Head', domain: 'web', image: '/team/Pallav.webp' },
		{ name: 'Vedant', role: 'Co-Head', domain: 'web', image: '/team/Vedant.webp' },
		{ name: 'Animesh', role: 'Head', domain: 'app', image: '/team/Animesh.webp' },
		{ name: 'Ritik', role: 'Co-Head', domain: 'app', image: '/team/ritik.webp' },
		{ name: 'Imran', role: 'Head', domain: 'web3', image: '/team/Imran.webp' },
		{ name: 'Swanandi', role: 'Co-Head', domain: 'web3', image: '/team/Swanandi.webp' },
		{ name: 'Ananya', role: 'Head', domain: 'multimedia', image: '/team/a.webp' },
		{ name: 'Alesha', role: 'Co-Head', domain: 'multimedia', image: '/team/Alesha.webp' },
		{ name: 'Parnika', role: 'Co-Head', domain: 'multimedia', image: '/team/Parnika.webp' },
		{ name: 'Shruti', role: 'Head', domain: 'content', image: '/team/Shruti.webp' },
		{ name: 'Varad', role: 'Co-Head', domain: 'content', image: '/team/varad.webp' },
		{ name: 'Anush', role: 'Head', domain: 'execution', image: '/team/Anush.webp' },
		{ name: 'Riddhi', role: 'Co-Head', domain: 'execution', image: '/team/riddhi.webp' },
		{ name: 'Atharva', role: 'Head', domain: 'finance', image: '/team/Atharva.webp' },
		{ name: 'Anvay', role: 'Co-Head', domain: 'finance', image: '/team/Anvay.webp' },
		{ name: 'Suhani', role: 'Co-Head', domain: 'finance', image: '/team/Suhani.webp' },
		{ name: 'Sahil', role: 'Head', domain: 'outreach', image: '/team/Sahil.webp' },
		{ name: 'Aditya', role: 'Co-Head', domain: 'outreach', image: '/team/Ab.webp' },
	],
}

/**
 * "Where are they now": past members and what they do today.
 * Add only what the person agreed to share.
 */
export const alumni: {
	name: string
	image: string
	then: string // 'Head of Cloud, 2025-26'
	now: string // 'Software engineer at ...'
	linkedin?: string
}[] = []

export function groupByDomain(members: TeamMember[]) {
	return (Object.keys(DOMAINS) as Domain[])
		.map((domain) => ({
			domain,
			title: DOMAINS[domain],
			members: members.filter((member) => member.domain === domain),
		}))
		.filter((group) => group.members.length > 0)
}
