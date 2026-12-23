import { ctf, type CtfRound } from '@/data/ctf'
import { launchesIn } from '@/lib/events'

const startOf = (day: string) => `${day}T00:00:00+05:30`
const endOf = (day: string) => Date.parse(`${day}T23:59:59+05:30`)

/** Is there still a round to come, or one going on? */
export const ctfAhead = (now = Date.now()) => now <= endOf(ctf.rounds[1].to)

/** Nobody can join any more once the first day is over. */
export const registrationClosed = (now = Date.now()) =>
	now > endOf(ctf.rounds[0].from)

/** 'IN 39 DAYS', 'TODAY', 'LIVE NOW' or 'OVER' */
export function roundStatus(round: CtfRound, now = Date.now()) {
	if (now > endOf(round.to)) return 'OVER'
	if (now > endOf(round.from)) return 'LIVE NOW'
	return launchesIn({ start: startOf(round.from) }, now)
}
