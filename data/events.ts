/**
 * GDG VIT Pune events. The Execution team edits only this file.
 *
 * Order does not matter: the site sorts by date, and an event moves from
 * Upcoming to Past by itself once `end` has passed.
 *
 * start, end        Date and time in India, e.g. '2026-12-11T15:00:00+05:30'.
 * dateLabel         Optional text to show instead of the computed date.
 * timeLabel         Optional text to show instead of the start and end time.
 * highlights        What we are proud of: a prize pool, a rank. Up to three short lines.
 * registrationLink  The Register button appears only while this is filled in.
 * detailsLink       The Details button.
 * ownSection        true = it has its own section on the home page, so the wheel leaves it out.
 * sample            true = placeholder, never shown on the live site.
 */

import { CTF_PAGE, ctf } from '@/data/ctf'

export type Event = {
	id: string
	title: string
	subtitle: string
	start: string
	end: string
	dateLabel?: string
	timeLabel?: string
	description: string
	highlights?: string[]
	image: string
	experience: string | null // null if not applicable or duration does not make sense
	participants: string | null // null until we know the number
	location: string
	registrationLink?: string
	detailsLink?: string
	ownSection?: boolean
	sample?: boolean
}

export const CHAPTER_PAGE =
	'https://gdg.community.dev/gdg-on-campus-vishwakarma-institute-of-technology-pune-india/'

const CHAPTER_EVENT =
	'https://gdg.community.dev/events/details/google-gdg-on-campus-vishwakarma-institute-of-technology-pune-india-presents-'

// Cloudinary sends each photo already resized and compressed. fl_strip_profile leaves out the
// colour profile some phones add, which costs the graphics chip an extra step while scrolling.
export const photo = (path: string) =>
	`https://res.cloudinary.com/da62knsgf/image/upload/f_auto,fl_strip_profile,q_auto,w_1000/${path}`
export const chapterPhoto = (id: string, size = 'w_960,h_640') =>
	`https://res.cloudinary.com/startup-grind/image/upload/c_fill,${size},f_auto,g_center,q_auto/v1/gcs/platform-data-goog/events/${id}`

export const events: Event[] = [
	{
		// everything about the contest itself is in data/ctf.ts
		id: 'ctf-2027',
		ownSection: true,
		title: ctf.title,
		subtitle: 'National-level cyber contest',
		start: `${ctf.rounds[0].from}T00:00:00+05:30`,
		end: `${ctf.rounds[1].to}T23:59:59+05:30`,
		timeLabel: '24 hours per round',
		description: ctf.about,
		image: '/media/ctf-card.webp',
		experience: '24 HOURS PER ROUND',
		participants: null,
		location: 'Online, the final on site',
		detailsLink: CTF_PAGE,
	},
	{
		id: 'flo-state-2026',
		title: 'Flo State',
		subtitle: 'AI and learning workshop with Flo101',
		start: '2026-12-11T15:00:00+05:30',
		end: '2026-12-11T17:00:00+05:30',
		description:
			'An interactive workshop with Flo101 on how AI can change the way we learn, work and create.',
		image: chapterPhoto('blob_PHsO54u'),
		experience: '2 HOURS',
		participants: null,
		location: 'Room 1400 Bibwewadi Campus',
		detailsLink: `${CHAPTER_EVENT}flo-state-with-flo101/`,
	},
	{
		id: 'into-the-gdgverse-2026',
		title: 'Into The GDGVerse',
		subtitle: 'Orientation and workshop',
		start: '2026-10-28T10:00:00+05:30',
		end: '2026-10-28T18:00:00+05:30',
		description:
			'Our orientation day for students who want to join GDG on Campus, followed by a hands-on session.',
		image: chapterPhoto('blob_Lr8EpfI'),
		experience: '1 DAY',
		participants: null,
		location: 'New Seminar Hall',
		detailsLink: `${CHAPTER_EVENT}into-the-gdgverse/`,
	},
	{
		id: 'crack-the-code-2026',
		title: 'Crack the Code',
		subtitle: 'Ace your interview with our mentors',
		start: '2026-05-20T16:00:00+05:30',
		end: '2026-05-20T18:00:00+05:30',
		description:
			'A session on cracking technical interviews and getting confident with data structures and algorithms.',
		image: '/gallery/blackhole.webp',
		experience: '2 HOURS',
		participants: null,
		location: 'VIT Bibwewadi',
		detailsLink: `${CHAPTER_EVENT}crack-the-code-ace-your-interview-with-our-mentors/`,
	},
	{
		id: 'wow-pune-2026',
		title: 'WOW Pune',
		subtitle: "Pune's biggest student developer fest",
		start: '2026-04-25T08:30:00+05:30',
		end: '2026-04-25T17:00:00+05:30',
		description:
			'A city-wide student developer fest, co-hosted with GDG on Campus chapters across Pune.',
		image: chapterPhoto('blob_boSgcKs'),
		experience: '1 DAY',
		participants: null,
		location: 'DYPIU Akurdi',
		detailsLink: 'https://www.wowpune.in/',
	},
	{
		id: 'hack-o-verse-2026',
		title: 'Hack-O-Verse',
		subtitle: 'OPEN INNOVATION HACKATHON',
		start: '2026-01-19T00:00:00+05:30',
		end: '2026-01-19T23:59:00+05:30',
		description:
			'A flagship open-innovation hackathon where students identify real-world problems and build impactful solutions using Google technologies.',
		highlights: ['#1 in India in registrations and submissions', '₹20K prize pool'],
		image: '/achievements/hov.webp',
		experience: null,
		participants: '1000+',
		location: 'Seminar Hall',
		detailsLink: CHAPTER_PAGE,
	},
	{
		id: 'cloud-study-jams-2025',
		title: 'Google Cloud StudyJams',
		subtitle: 'Google Cloud learning series',
		start: '2025-10-01T00:00:00+05:30',
		end: '2025-10-31T23:59:00+05:30',
		dateLabel: 'OCT, 2025',
		description:
			'A month long series of workshops and hands-on labs focused on Google Cloud technologies, covering topics such as cloud fundamentals, data engineering, and machine learning on Google Cloud Platform.',
		highlights: ['Recognised as a Tier-1 chapter', '100+ Google Cloud completions'],
		image: photo('v1768413293/IMG_8180_d5doh8.jpg'),
		experience: null,
		participants: '100+',
		location: 'Online',
		detailsLink: CHAPTER_PAGE,
	},
	{
		id: 'create-a-thon-2025',
		title: 'Create-a-Thon',
		subtitle: 'CREATIVE TECH COMPETITION',
		start: '2025-04-12T00:00:00+05:30',
		end: '2025-04-12T23:59:00+05:30',
		description:
			'A creative tech competition combining design, storytelling, and technology, encouraging participants to build innovative projects within a fixed theme.',
		highlights: ['₹50K+ prize pool'],
		image: '/achievements/create.webp',
		experience: '7 DAYS',
		participants: '1000+',
		location: '1325-1328 Bibwewadi Campus',
		detailsLink: CHAPTER_PAGE,
	},
	{
		id: 'devx-2025',
		title: 'devX Speaker Series',
		subtitle: 'multi-day speaker series',
		start: '2025-03-27T00:00:00+05:30',
		end: '2025-03-28T23:59:00+05:30',
		description:
			'A multi-day speaker series featuring industry professionals covering AIML, Web3, and data analytics, including sessions on machine learning, blockchain fundamentals, and a Tableau workshop conducted in collaboration with the Tableau Ambassador Program.',
		image: photo('v1768413469/_DSC8867_vg06rd.jpg'),
		experience: '2 DAYS',
		participants: '300+',
		location: '1325-1328 Bibwewadi Campus',
		detailsLink: CHAPTER_PAGE,
	},
	{
		id: 'web-blitz-2024',
		title: 'Web Blitz',
		subtitle: 'Hands-on web development workshop',
		start: '2024-04-12T00:00:00+05:30',
		end: '2024-04-14T23:59:00+05:30',
		description:
			'A hands-on web development workshop focused on HTML, CSS, JavaScript, React basics, and modern web practices to kickstart students’ web development journey.',
		image: photo(
			'v1768413930/456229527_1012838817053932_2658903234004751981_n_oqauhz.jpg',
		),
		experience: '3 DAYS',
		participants: '700+',
		location: '1325-1328 Bibwewadi Campus',
		detailsLink: CHAPTER_PAGE,
	},
	{
		id: 'tensor-fiesta-2024',
		title: 'Tensor Fiesta',
		subtitle: 'AI and ML hackathon',
		start: '2024-02-20T14:00:00+05:30',
		end: '2024-02-25T14:30:00+05:30',
		description:
			'A hackathon on artificial intelligence and machine learning, with one track on text analysis and one on contract analysis.',
		highlights: ['₹25K+ prize pool'],
		image: '/achievements/tensorfiesta.webp',
		experience: '5 DAYS',
		participants: '200',
		location: 'Room 1328 and online',
		detailsLink: CHAPTER_PAGE,
	},
	{
		id: 'flutter-forge-2024',
		title: 'Flutter Forge',
		subtitle: 'Flutter workshop',
		start: '2024-03-16T00:00:00+05:30',
		end: '2024-03-16T23:59:00+05:30',
		description:
			'An immersive Flutter workshop introducing cross-platform app development, UI building, Firebase integration, and real-world app development concepts.',
		image: photo(
			'v1768413886/456415876_370263439288574_2792809665262326446_n_ryib6v.jpg',
		),
		experience: '1 DAY',
		participants: '400+',
		location: '1325-1328 Bibwewadi Campus',
		detailsLink: CHAPTER_PAGE,
	},
]
