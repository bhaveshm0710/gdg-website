import Link from 'next/link'
import { CTF_PAGE, ctf } from '@/data/ctf'
import { CHAPTER_PAGE } from '@/data/events'
import { projects } from '@/data/projects'
import { DOMAINS, coreTeam } from '@/data/team'
import { newsletters } from '@/data/newsletters'
import { ctfAhead } from '@/lib/ctf'
import { eventDate, isPast, pastEvents, upcomingEvents } from '@/lib/events'
import { COLLEGE, MISSION } from '@/lib/site'

const PAGES = [
	['Arcade', '/arcade'],
	['Newsletter', '/newsletter'],
	['Join us', '/join'],
	['Boarding pass', '/boarding-pass'],
	['Mission patches', '/patches'],
	['Verify a certificate', '/verify'],
]

/**
 * The words of the home page without any design. They lie behind the intro and leave
 * together with it.
 *
 * The real sections only exist after the intro. Google waits for them, but many other
 * readers (link previews, AI assistants, browsers without JavaScript) only take the page as it
 * arrives, and that used to be nothing but the briefing. The words come from the same
 * files as the real sections, so both always say the same thing.
 *
 * The links have no tab stop: nobody should land on something behind the intro.
 */
export function PlainHome() {
	return (
		<div className="plain-home">
			{/* without JavaScript the intro can never end, so show the words instead */}
			<noscript>
				<style>{'.intro{display:none}.plain-home{position:static;color:#fff}'}</style>
			</noscript>
			<h1>Google Developer Groups, {COLLEGE}</h1>
			<p>Learn. Build. Innovate.</p>

			<h2>Our Mission</h2>
			<p>{MISSION}</p>

			{ctfAhead() && (
				<>
					<h2>{ctf.title}</h2>
					<p>{ctf.about}</p>
					<ul>
						{ctf.rounds.map((round) => (
							<li key={round.name}>
								{round.name}, {round.dates} 2027
								{ctf.datesFinal ? '' : ' (tentative)'}. {round.where}. {round.what}
							</li>
						))}
					</ul>
					<Link href={CTF_PAGE} prefetch={false} tabIndex={-1}>
						Learn more about {ctf.title}
					</Link>
				</>
			)}

			<h2>Events</h2>
			<ul>
				{[...upcomingEvents(), ...pastEvents()].map((event) => (
					<li key={event.id}>
						<h3>{event.title}</h3>
						<p>
							{event.subtitle}, {eventDate(event)}, {event.location}
						</p>
						<p>
							{isPast(event)
								? (event.recap ?? event.description)
								: event.description}
							{event.highlights && ` ${event.highlights.join('. ')}.`}
						</p>
					</li>
				))}
			</ul>

			<h2>Built by GDG</h2>
			<ul>
				{projects.map((project) => (
					<li key={project.name}>
						<a href={project.github} tabIndex={-1}>
							{project.name}
						</a>
						: {project.description}
					</li>
				))}
			</ul>

			<h2>Meet Our Team</h2>
			<h3>Core Team {coreTeam.term}</h3>
			<ul>
				{coreTeam.members.map((member) => (
					<li key={member.name}>
						{member.name}, {member.role}, {DOMAINS[member.domain]}
					</li>
				))}
			</ul>

			<h2>Newsletter</h2>
			<ul>
				{newsletters
					.filter((newsletter) => !newsletter.draft)
					.map((newsletter) => (
						<li key={newsletter.slug}>
							<Link
								href={`/newsletter/${newsletter.slug}`}
								prefetch={false}
								tabIndex={-1}
							>
								{newsletter.title}
							</Link>
							, {newsletter.date}. {newsletter.description}
						</li>
					))}
			</ul>

			<h2>Explore</h2>
			<ul>
				{PAGES.map(([label, href]) => (
					<li key={href}>
						<Link href={href} prefetch={false} tabIndex={-1}>
							{label}
						</Link>
					</li>
				))}
				<li>
					<a href={CHAPTER_PAGE} tabIndex={-1}>
						Our chapter page on Google Developer Groups
					</a>
				</li>
			</ul>
		</div>
	)
}
