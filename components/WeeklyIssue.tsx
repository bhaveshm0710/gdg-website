'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import { Paper } from '@/components/pixel'
import type { Story, WeeklyIssue as Issue } from '@/data/newsletters'
import { trivia } from '@/data/trivia'
import { eventDate, eventTime, upcomingEvents } from '@/lib/events'

const never = () => () => {}

function Section({
	title,
	color = '',
	children,
}: {
	title: string
	color?: string
	children: React.ReactNode
}) {
	return (
		<section>
			<h2 className={`px !text-3xl ${color}`}>{title}</h2>
			<div className="mt-3 space-y-5 bg-[#e1e1e1] p-5 sm:p-7 leading-relaxed">
				{children}
			</div>
		</section>
	)
}

function Stories({ stories }: { stories: Story[] }) {
	return stories.map((story) => (
		<article key={story.title}>
			<h3 className="text-lg font-bold">{story.title}</h3>
			<p>{story.text}</p>
			{story.url && (
				<a
					href={story.url}
					target="_blank"
					rel="noopener noreferrer"
					className="font-bold underline"
				>
					Read it here
				</a>
			)}
		</article>
	))
}

/** The fixed layout of every weekly issue, set like the pages of the PDF editions. */
export function WeeklyIssue({ issue }: { issue: Issue }) {
	// the page is prerendered, so today's events are worked out in the browser
	const inBrowser = useSyncExternalStore(
		never,
		() => true,
		() => false,
	)
	const events = inBrowser ? upcomingEvents().slice(0, 3) : []
	const question = trivia.find((item) => item.week === issue.triviaWeek)

	return (
		<Paper className="space-y-10 p-5 sm:p-10">
			<Section title="Tech news" color="px-blue">
				<Stories stories={issue.techNews} />
			</Section>
			<Section title="Upcoming events" color="px-red">
				{events.map((event) => (
					<article key={event.id}>
						<h3 className="text-lg font-bold">{event.title}</h3>
						<p>
							{eventDate(event)}, {eventTime(event)}, {event.location}
						</p>
						<p>{event.description}</p>
					</article>
				))}
				{inBrowser && events.length === 0 && (
					<p>Nothing on the calendar yet. The next issue will tell you.</p>
				)}
				<Link href="/#events" className="inline-block font-bold underline">
					All events
				</Link>
			</Section>
			<Section title="AI/ML and Google updates">
				<Stories stories={issue.devUpdates} />
			</Section>
			<Section title="One tech fact" color="px-green">
				<p>{issue.techFact}</p>
			</Section>
			<Section title="Community highlight" color="px-blue">
				<Stories stories={[issue.highlight]} />
			</Section>
			<Section title="Top arcade scores" color="px-red">
				{issue.topScores.length > 0 ? (
					<table className="w-full text-left">
						<tbody>
							{issue.topScores.map((row) => (
								<tr
									key={row.game + row.name}
									className="border-b-2 border-dotted border-black/40"
								>
									<td className="py-2 pr-4 font-bold">{row.game}</td>
									<td className="py-2 pr-4">{row.name}</td>
									<td className="py-2 text-right tabular-nums">
										{row.score}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				) : (
					<p>
						No scores yet this week.{' '}
						<Link href="/arcade" className="font-bold underline">
							Be the first
						</Link>
						.
					</p>
				)}
			</Section>
			{question && (
				<Section title="Trivia answer">
					<p className="font-bold">{question.question}</p>
					<p>{question.explanation}</p>
				</Section>
			)}
		</Paper>
	)
}
