/**
 * The core team. Update only this file when the team changes; the page arranges itself.
 *
 * New members come from the Google Form (name, role, domain, photo, LinkedIn, GitHub):
 *   1. Cut the photo roughly around the head, then make it round and small with
 *      node scripts/photo.mjs team photo.jpg name
 *   2. Add one entry to teamMembers. Keep people of one domain next to each other.
 * The people in `leads` are at the sun, every other domain is a planet.
 */

// In the order of the trip through the team. media/planets.png has the planets in the same order
export const DOMAINS = {
	leads: 'Chapter Leads',
	multimedia: 'Multimedia',
	cloud: 'Cloud',
	execution: 'Execution',
	content: 'Content Creation',
	finance: 'Finance & Sponsorship',
	outreach: 'Publicity & Outreach',
	aiml: 'AI & Machine Learning',
	web: 'Web Development',
	app: 'App Development',
	web3: 'Web3',
} as const

export type Domain = keyof typeof DOMAINS

export type TeamMember = {
	name: string
	role: string
	domain: Domain
	image: string
	hoverImage?: string // a second photo, shown when the person is picked
	linkedin?: string // paste the full address. As long as it is '', the icon is dim and opens nothing
	github?: string
}

export const teamMembers: TeamMember[] = [
	{
		name: 'Aditya Bhattacharya',
		role: 'Co-Lead',
		domain: 'leads',
		image: '/team/aditya-bhattacharya.webp',
		hoverImage: '/team/aditya-bhattacharya-2.webp',
		linkedin: 'https://www.linkedin.com/in/aditya-bhattacharya-software-developer/',
		github: 'https://github.com/AdityaBhattacharya1',
	},
	{
		name: 'Kartik Chavan',
		role: 'Organizer',
		domain: 'leads',
		image: '/team/kartik-chavan.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Aparna Nimishakavi',
		role: 'Co-Lead',
		domain: 'leads',
		image: '/team/aparna.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Ananya',
		role: 'Head',
		domain: 'multimedia',
		image: '/team/ananya.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Alesha',
		role: 'Co-Head',
		domain: 'multimedia',
		image: '/team/alesha-mulla.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Parnika',
		role: 'Co-Head',
		domain: 'multimedia',
		image: '/team/parnika.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Orison',
		role: 'Head',
		domain: 'cloud',
		image: '/team/orison.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Kabir Khanuja',
		role: 'Co-Head',
		domain: 'cloud',
		image: '/team/kabir.webp',
		hoverImage: '/team/kabir-2.webp',
		linkedin: 'https://linkedin.com/in/kabirkhanuja',
		github: 'https://github.com/KabirKhanuja',
	},
	{
		name: 'Anush',
		role: 'Head',
		domain: 'execution',
		image: '/team/anush.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Riddhi',
		role: 'Co-Head',
		domain: 'execution',
		image: '/team/riddhi.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Shruti',
		role: 'Head',
		domain: 'content',
		image: '/team/shruti.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Varad',
		role: 'Co-Head',
		domain: 'content',
		image: '/team/varad.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Atharva',
		role: 'Head',
		domain: 'finance',
		image: '/team/atharva.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Anvay',
		role: 'Co-Head',
		domain: 'finance',
		image: '/team/anvay.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Suhani',
		role: 'Co-Head',
		domain: 'finance',
		image: '/team/suhani.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Sahil',
		role: 'Head',
		domain: 'outreach',
		image: '/team/sahil.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Aditya',
		role: 'Co-Head',
		domain: 'outreach',
		image: '/team/aditya.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Sarvadnya',
		role: 'Head',
		domain: 'aiml',
		image: '/team/sarvadnya.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Mahendrakumar',
		role: 'Co-Head',
		domain: 'aiml',
		image: '/team/mahendrakumar.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Pallav',
		role: 'Head',
		domain: 'web',
		image: '/team/pallav.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Vedant',
		role: 'Co-Head',
		domain: 'web',
		image: '/team/vedant.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Animesh',
		role: 'Head',
		domain: 'app',
		image: '/team/animesh.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Ritik',
		role: 'Co-Head',
		domain: 'app',
		image: '/team/ritik.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Imran',
		role: 'Head',
		domain: 'web3',
		image: '/team/imran.webp',
		linkedin: '',
		github: '',
	},
	{
		name: 'Swanandi',
		role: 'Co-Head',
		domain: 'web3',
		image: '/team/swanandi.webp',
		linkedin: '',
		github: '',
	},
]

/** "Co-Head of Cloud", and for the leads just "Organizer". */
export const fullRole = ({ role, domain }: TeamMember) =>
	domain === 'leads' ? role : `${role} of ${DOMAINS[domain]}`

export function groupByDomain(members: TeamMember[]) {
	return (Object.keys(DOMAINS) as Domain[])
		.map((domain) => ({
			domain,
			title: DOMAINS[domain],
			members: members.filter((member) => member.domain === domain),
		}))
		.filter((group) => group.members.length > 0)
}
