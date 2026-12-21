import 'server-only'

/**
 * Certificates that /verify can confirm. This file stays on the server: a visitor
 * only ever gets the answer for the one ID they typed, never the list.
 * But this repository is public, so for real certificates use IDs that cannot be
 * guessed (for example GDGVIT-HOV26-7F3K9Q) and only names people agreed to show.
 */
export type Certificate = {
	id: string
	name: string
	event: string
	date: string
	role: string // 'Participant', 'Winner', 'Speaker'...
	sample?: boolean
}

export const certificates: Certificate[] = [
	{
		id: 'GDGVIT-SAMPLE-0001',
		sample: true,
		name: 'Sample Participant',
		event: 'Hack-O-Verse',
		date: '2026-01-19',
		role: 'Participant',
	},
]
