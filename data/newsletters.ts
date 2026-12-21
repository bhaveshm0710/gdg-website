import { withoutHiddenSamples } from '@/lib/samples'

/**
 * Newsletter editions.
 *
 * Editions 1 to 3 are PDFs on Drive. From edition 4 the newsletter is weekly and each issue is
 * its own page with the same sections every time: copy the newest weekly entry, change the
 * number and the text, and publish. Only the link of the page is sent to subscribers.
 * The upcoming events are filled in from data/events.ts by themselves.
 */
export type Story = { title: string; text: string; url?: string }

export type WeeklyIssue = {
	techNews: Story[]
	devUpdates: Story[] // AI/ML and Google developer updates
	techFact: string
	highlight: Story // community highlight
	topScores: { game: string; name: string; score: string }[]
	triviaWeek: string // `week` of the question in data/trivia.ts whose answer is explained
}

export type Newsletter = {
	id: number
	slug: string
	title: string
	description: string
	date: string
	edition: string
	tags: string[]
	driveLink?: string // the PDF editions
	contents?: { page: number; title: string }[] // what is inside, shown in the archive
	weekly?: WeeklyIssue // the weekly editions
	draft?: boolean // true = not on the live site yet
}

const allNewsletters: Newsletter[] = [
	{
		id: 1,
		slug: 'edition-1',
		title: 'The First Edition',
		description:
			'This issue is packed with fresh insights, community highlights, and interactive sections designed to keep you inspired and up to date with the latest in tech.',
		date: 'FEB 2026',
		edition: 'Edition 1',
		driveLink:
			'https://drive.google.com/file/d/1aMEpwQf3AdtBkrQ5gPSNT15XRBiXou_Y/view?usp=sharing',
		contents: [
			{ page: 1, title: 'Will AI replace developers? Two sides' },
			{ page: 2, title: 'Bhailang, the language that says "bol bhai"' },
			{ page: 3, title: 'One prompt, three AI tools' },
			{ page: 4, title: 'Kahoot time' },
		],
		tags: ['Community', 'Recap'],
	},
	{
		id: 2,
		slug: 'edition-2',
		title: 'The Open Source Issue',
		description:
			'From the tools developers rely on every day to the communities that build them, open source is where collaboration meets real-world impact.',
		date: 'MAR 2026',
		edition: 'Edition 2',
		driveLink:
			'https://drive.google.com/file/d/1SJOe_ayQlvD39VqT5O-y4cpWW3L6uCwV/view?usp=sharing',
		contents: [
			{ page: 2, title: 'Your first open source pull request' },
			{ page: 3, title: 'Code that reads like a Shakespeare play' },
			{ page: 4, title: 'Getting into cloud, step by step' },
			{ page: 5, title: 'What an LLM actually is' },
		],
		tags: ['Open Source', 'GenAI', 'Career'],
	},
	{
		id: 3,
		slug: 'edition-3',
		title: 'The Startup Edition',
		description:
			'The ideas, the grit, and the stories that prove big things often start small - from student founders who built something meaningful right out of college, to legendary ventures that reshaped entire industries.',
		date: 'APR 2026',
		edition: 'Edition 3',
		driveLink:
			'https://drive.google.com/file/d/1GNBaSs6nFNqo6e5OfBIPE7tkvrcjucM0/view?usp=sharing',
		contents: [
			{ page: 2, title: 'Challenge: the kth largest number' },
			{ page: 3, title: 'A binary search with two bugs' },
			{ page: 3, title: 'Figma started as a student idea' },
			{ page: 4, title: 'How Flipkart got India to buy online' },
		],
		tags: ['Startups', 'Entrepreneurship'],
	},
	{
		id: 4,
		slug: 'edition-4',
		draft: true,
		title: 'The Weekly Launch',
		description:
			'The first weekly issue: tech news, upcoming events, Google developer updates, one tech fact, a community highlight, the top arcade scores and the trivia answer.',
		date: 'DEC 21, 2026',
		edition: 'Edition 4',
		tags: ['Weekly'],
		weekly: {
			techNews: [
				{
					title: 'Headline goes here',
					text: 'Content Creation adds three stories a week. Two lines each: what happened, and why a student developer should care.',
				},
			],
			devUpdates: [
				{
					title: 'Update goes here',
					text: 'The AI/ML team picks one or two releases from Google or the wider AI world, with a link to try them.',
				},
			],
			techFact:
				'In 1947, operators of the Harvard Mark II computer found a moth stuck in a relay and taped it into their logbook as the "first actual case of bug being found".',
			highlight: {
				title: 'Hack-O-Verse ranked #1 in India',
				text: 'Our open-innovation hackathon came first in the country for registrations and submissions.',
			},
			topScores: [],
			triviaWeek: '2026-12-14',
		},
	},
]

export const newsletters = withoutHiddenSamples(
	allNewsletters.map((n) => ({ ...n, sample: n.draft })),
)

/** Picture of the first page, made by Drive. */
export function getCoverUrl(driveLink: string): string | null {
	const match = driveLink.match(/\/d\/([a-zA-Z0-9_-]+)/)
	return match && `https://drive.google.com/thumbnail?id=${match[1]}&sz=w800`
}

export function getDriveEmbedUrl(driveLink: string): string {
	const match = driveLink.match(/\/d\/([a-zA-Z0-9_-]+)/)
	if (!match) return driveLink
	return `https://drive.google.com/file/d/${match[1]}/preview`
}
