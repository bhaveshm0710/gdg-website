/**
 * Requiem CTF 2027, our Capture the Flag contest. The poster on the home page, the /requiem page, the intro, the events
 * wheel and the calendar link all read this file, so change a date only here.
 * The poster leaves the home page by itself after the last round.
 *
 * site      The contest's own website, where teams register and play, for example
 *           'https://ctf.gdgvitpune.com'. While it is empty our pages say "Registration opens
 *           soon". Fill it in and every button leads there.
 * datesFinal  While this is false, a line under the rounds says that the dates may still move.
 * teamSize  For example 'Up to 4 people'. Shown only when filled in.
 * venue     For example 'New Seminar Hall, VIT Pune, Bibwewadi'. Shown only when filled in, and
 *           Google can then list the final as an event.
 */
/** The address of its page. The folder with the page has the same name: app/requiem. */
export const CTF_PAGE = '/requiem'

export type CtfRound = {
	name: string
	from: string
	to: string
	dates: string
	where: string
	what: string
}

export const ctf: {
	title: string
	pitch: string
	about: string
	rounds: [CtfRound, CtfRound]
	topics: { name: string; text: string }[]
	datesFinal: boolean
	site: string
	teamSize?: string
	venue?: string
} = {
	title: 'Requiem CTF 2027',
	pitch: '24 hours online. Then the best 20 teams meet on site for another 24. Break the code, find the flags, and be faster than everybody else.',
	about: 'A national-level Capture the Flag contest in two rounds. Every challenge hides a secret word, the flag, and your team has to break in and find it.',
	rounds: [
		{
			name: 'Round 1',
			from: '2027-01-30',
			to: '2027-01-31',
			dates: '30 to 31 January',
			where: 'Online',
			what: '24 hours. Play from wherever you are.',
		},
		{
			name: 'Round 2',
			from: '2027-02-05',
			to: '2027-02-06',
			dates: '5 to 6 February',
			where: 'On site',
			what: '24 hours. Only the top 20 teams get in.',
		},
	],
	topics: [
		{ name: 'Web', text: 'Find the weak spot of a website.' },
		{ name: 'Cryptography', text: 'Read messages that were meant to stay secret.' },
		{ name: 'Forensics', text: 'Work out what happened from the traces it left.' },
		{ name: 'OSINT', text: 'Find the answer in what is already public.' },
		{ name: 'Pwn', text: 'Make a program do what it was never meant to do.' },
		{ name: 'Cloud and network', text: 'Follow the traffic and see where it leads.' },
		{ name: 'AI security', text: 'Find out how somebody manipulated an AI.' },
	],
	datesFinal: false,
	site: '',
}
