/**
 * Weekly tech trivia. The newest question whose week has started is on the home page.
 * The full explanation goes in that week's newsletter, so `short` stays short.
 */
export type Trivia = {
	week: string // the Monday it starts, 'YYYY-MM-DD'
	question: string
	options: string[]
	answer: number // position in options, starting at 0
	short: string // shown right after answering
	explanation: string // printed in the newsletter
}

export const trivia: Trivia[] = [
	{
		week: '2026-12-14',
		question:
			'Which open-source project, released by Google in 2014, became the most widely used container orchestrator?',
		options: ['Borg', 'Kubernetes', 'Docker Swarm', 'Nomad'],
		answer: 1,
		short: 'It is Kubernetes, often written K8s.',
		explanation:
			'Kubernetes. Google open-sourced it in 2014, building on lessons from Borg, the cluster manager it uses internally. The name is Greek for helmsman, and K8s counts the eight letters between the K and the s.',
	},
	{
		week: '2026-12-21',
		question:
			'At Google I/O 2017, Google announced official support for which language on Android?',
		options: ['Swift', 'Kotlin', 'Rust', 'Dart'],
		answer: 1,
		short: 'It is Kotlin, created by JetBrains.',
		explanation:
			'Kotlin. Google announced support at I/O 2017, and in 2019 it made Android development Kotlin-first.',
	},
	{
		week: '2026-12-28',
		question: 'In which language do you write a Flutter app?',
		options: ['Kotlin', 'TypeScript', 'Dart', 'Go'],
		answer: 2,
		short: 'It is Dart, which Google unveiled in 2011.',
		explanation:
			'Dart. Google unveiled it in 2011. It compiles ahead of time to native code for phones and to JavaScript for the web, which is how one Flutter codebase runs on both.',
	},
]

export function currentTrivia(now = Date.now()): Trivia {
	const started = trivia.filter(
		(item) => Date.parse(`${item.week}T00:00:00+05:30`) <= now,
	)
	return started.at(-1) ?? trivia[0]
}
