import { faq } from '@/data/faq'
import { DOMAINS, coreTeam, pastTeam } from '@/data/team'
import { projects } from '@/data/projects'
import { newsletters } from '@/data/newsletters'
import { eventDate, pastEvents, upcomingEvents } from '@/lib/events'

/** Everything Ask GDG is allowed to talk about, as plain text. */
export function siteFacts(): string {
	const events = (title: string, list: ReturnType<typeof upcomingEvents>) =>
		`${title}:\n${
			list
				.map(
					(e) =>
						`- ${e.title} (${e.category}), ${eventDate(e)}, ${e.location}. ${e.recap ?? e.description}${e.registrationLink ? ` Register: ${e.registrationLink}` : ''}`,
				)
				.join('\n') || '- none announced yet'
		}`
	const team = (label: string, t: typeof coreTeam) =>
		`${label} ${t.term}:\n${t.members.map((m) => `- ${m.name}: ${m.role}, ${DOMAINS[m.domain]}`).join('\n')}`

	return [
		events('Upcoming events', upcomingEvents()),
		events('Past events', pastEvents()),
		team('Core team', coreTeam),
		team('Past core team', pastTeam),
		`Projects:\n${projects.map((p) => `- ${p.name}: ${p.description} ${p.github}`).join('\n')}`,
		`Newsletter editions: ${newsletters
			.filter((n) => !n.draft)
			.map((n) => `${n.edition} "${n.title}" (${n.date})`)
			.join('; ')}`,
		`Questions and answers:\n${faq.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n')}`,
	].join('\n\n')
}

const STOP_WORDS = new Set(
	'a an the is are was were do does did can i you we they my your our of for to in on at and or it this that what how when who which with be about me tell please gdg vit pune'.split(
		' ',
	),
)
const words = (text: string) =>
	text
		.toLowerCase()
		.split(/[^a-z0-9₹#+-]+/)
		.filter((word) => word.length > 1 && !STOP_WORDS.has(word))

/** Finds the best answer by matching words. Used when there is no Gemini key. */
export function answerFromSite(question: string): string {
	const asked = words(question)
	const has = (...list: string[]) => list.some((word) => asked.includes(word))
	const next = upcomingEvents()[0]

	if (has('next', 'upcoming', 'soon') && !has('recruitment', 'hear'))
		return next
			? `Our next event is ${next.title} on ${eventDate(next)} at ${next.location}. ${next.description}`
			: 'The next event is not announced yet. The home page shows it first, and the newsletter tells you too.'

	const event = [...upcomingEvents(), ...pastEvents()].find((e) => {
		const title = words(e.title)
		const joined = e.title.toLowerCase().replace(/[^a-z0-9]/g, '')
		return (
			question.toLowerCase().replace(/[^a-z0-9]/g, '').includes(joined) ||
			(title.length > 0 && title.every((word) => asked.includes(word)))
		)
	})
	if (event)
		return `${event.title}, ${eventDate(event)}, ${event.location}. ${event.recap ?? event.description}`

	const person = [...coreTeam.members, ...pastTeam.members].find((m) =>
		words(m.name).some((word) => asked.includes(word)),
	)
	if (person) {
		const current = coreTeam.members.includes(person)
		return `${person.name}: ${person.role}, ${DOMAINS[person.domain]}, core team ${current ? coreTeam.term : pastTeam.term}.`
	}
	if (has('organizer', 'organiser', 'lead', 'leads', 'head', 'runs'))
		return `The ${coreTeam.term} team: ${coreTeam.members.map((m) => `${m.name} (${m.role})`).join(', ')}.`

	const best = faq
		.map((item) => ({
			item,
			score: words(item.question + ' ' + item.keywords).filter((word) =>
				asked.includes(word),
			).length,
		}))
		.sort((a, b) => b.score - a.score)[0]
	return best.score > 0
		? best.item.answer
		: 'I do not know that one. Email gdg@vit.edu and the team will help you.'
}
