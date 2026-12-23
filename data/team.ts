/**
 * The core team. Update only this file when the team changes; the design stays the same.
 *
 * New members come from the Google Form (name, role, domain, photo, LinkedIn, one-line intro):
 *   1. Resize the photo to about 760 px wide, save it as .webp in public/team/.
 *   2. Add one entry to coreTeam.members. The site groups people by `domain` by itself.
 * When a new team starts, replace the entries and change `term`.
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

export function groupByDomain(members: TeamMember[]) {
	return (Object.keys(DOMAINS) as Domain[])
		.map((domain) => ({
			domain,
			title: DOMAINS[domain],
			members: members.filter((member) => member.domain === domain),
		}))
		.filter((group) => group.members.length > 0)
}
