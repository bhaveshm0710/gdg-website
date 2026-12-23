import { CtfScene } from '@/components/CtfScene'
import { Paper } from '@/components/pixel'
import { PageTitle, SpacePage } from '@/components/SpacePage'
import { CtfRegister, CtfRounds, CtfStatus } from '@/components/sections/CtfPoster'
import { CTF_PAGE, ctf } from '@/data/ctf'
import { pageMetadata } from '@/lib/pageMetadata'
import { SITE_NAME, SITE_URL } from '@/lib/site'

const [round1, round2] = ctf.rounds

export const metadata = pageMetadata(
	CTF_PAGE,
	ctf.title,
	`National-level Capture the Flag (CTF) by GDG VIT Pune. Round 1 online, ${round1.dates} 2027. Final for the top 20 teams, ${round2.dates}. Web, crypto, forensics and more.`,
	'/media/ctf-share.jpg',
)

const STEPS = [
	{
		title: 'Get your team',
		text: `${ctf.teamSize ? `${ctf.teamSize}. ` : ''}Find people you like solving things with. Round 1 is online, so your team can play from anywhere in India.`,
	},
	{
		title: 'Play online',
		text: `${round1.dates}, 24 hours. Every challenge has its own points, and a live leaderboard shows where your team stands.`,
	},
	{
		title: 'Meet the best 20',
		text: `The top 20 teams come to round 2, ${round2.dates}${ctf.venue ? `, at ${ctf.venue}` : ''}. Same idea, same 24 hours, but now you can see the people who are ahead of you.`,
	},
]

const STEP_COLORS = ['px-blue', 'px-red', 'px-green']

/** Google lists an event only when it knows the place, so this waits for ctf.venue. */
const eventJsonLd = ctf.venue && {
	'@context': 'https://schema.org',
	'@type': 'Event',
	name: `${ctf.title}, the final`,
	description: ctf.about,
	image: `${SITE_URL}/media/ctf-share.jpg`,
	startDate: round2.from,
	endDate: round2.to,
	eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
	location: {
		'@type': 'Place',
		name: ctf.venue,
		address: { '@type': 'PostalAddress', addressLocality: 'Pune', addressCountry: 'IN' },
	},
	organizer: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
}

export default function CtfPage() {
	return (
		<SpacePage>
			{eventJsonLd && (
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }}
				/>
			)}
			<PageTitle>{ctf.title}</PageTitle>

			<div className="max-w-5xl mx-auto px-4 pb-28">
				<div className="grid items-center gap-10 md:grid-cols-[1fr_440px]">
					<div className="font-print">
						<p className="text-lg leading-relaxed text-white/85">{ctf.about}</p>
						<CtfStatus className="mt-7" />
					</div>
					<CtfScene />
				</div>
				<CtfRounds className="mt-12" />

				<div className="mt-16">
					<Paper className="p-6 sm:p-10">
						<h2 className="font-pixel text-4xl sm:text-5xl">How it works</h2>
						<ol className="mt-6">
							{STEPS.map((step, index) => (
								<li
									key={step.title}
									className="grid gap-2 border-b-2 border-dotted border-black/30 py-5 sm:grid-cols-[260px_1fr] sm:items-center"
								>
									<h3>
										<span className={`px ${STEP_COLORS[index]}`}>
											{index + 1}. {step.title}
										</span>
									</h3>
									<p className="leading-relaxed">{step.text}</p>
								</li>
							))}
						</ol>
						<h2 className="font-pixel mt-10 text-4xl">What will you break into?</h2>
						<dl className="mt-4 grid gap-x-10 sm:grid-cols-2">
							{ctf.topics.map((topic) => (
								<div
									key={topic.name}
									className="border-b-2 border-dotted border-black/30 py-3"
								>
									<dt className="font-pixel text-2xl">{topic.name}</dt>
									<dd className="leading-relaxed">{topic.text}</dd>
								</div>
							))}
						</dl>
						<h2 className="font-pixel mt-10 text-4xl">What is a flag?</h2>
						<p className="mt-2 max-w-2xl leading-relaxed">
							A short secret text hidden inside a challenge. You know it when you
							see it, because it looks something like this:
						</p>
						<p className="font-pixel mt-3 inline-block bg-[#111] px-4 py-2 text-2xl text-[#a9e7a0] sm:text-3xl">
							GDG{'{'}you_found_me{'}'}
						</p>
						<p className="mt-3 max-w-2xl leading-relaxed">
							Send it in and your team gets the points. This one is only an
							example, so it is worth nothing. Nice try.
						</p>
					</Paper>
				</div>

				<CtfRegister />
			</div>
		</SpacePage>
	)
}
