import { useSyncExternalStore } from 'react'
import { readStore, writeStore } from '@/lib/store'

/** The hidden signals of the home page, in the order you pass them. */
export const SIGNALS = [
	{ id: 'blackhole', hint: 'Hold the black hole at the top until it gives one back.' },
	{ id: 'mission', hint: 'One is flickering near our mission.' },
	{ id: 'team', hint: 'One is close to the people who run this.' },
	{ id: 'gallery', hint: 'One is floating near our photos.' },
	{ id: 'newsletter', hint: 'One is right under the newsletter.' },
] as const

export type SignalId = (typeof SIGNALS)[number]['id']

const NONE: SignalId[] = []
const listeners = new Set<() => void>()
let found: SignalId[] | undefined

// a browser may still remember a star that has moved to another place since
const current = () =>
	(found ??= readStore<SignalId[]>('signals', NONE).filter((id) =>
		SIGNALS.some((signal) => signal.id === id),
	))

const subscribe = (listener: () => void) => {
	listeners.add(listener)
	return () => {
		listeners.delete(listener)
	}
}

export function collectSignal(id: SignalId) {
	if (current().includes(id)) return
	found = [...current(), id]
	writeStore('signals', found)
	listeners.forEach((listener) => listener())
}

/** The signals found so far. Every component that uses this updates together. */
export const useSignals = () =>
	useSyncExternalStore(subscribe, current, () => NONE)

/** True for everybody who once found all five, also while they play again. */
export const useHunter = () =>
	useSyncExternalStore(
		subscribe,
		() => current().length === SIGNALS.length || readStore('hunter', false),
		() => false,
	)

/** Puts all five stars back on the home page. The patch and the stamp stay. */
export function hideSignalsAgain() {
	writeStore('hunter', true)
	writeStore('hunt-told', false)
	found = NONE
	writeStore('signals', found)
	listeners.forEach((listener) => listener())
}

export const nextHint = (have: SignalId[]) =>
	SIGNALS.find((signal) => !have.includes(signal.id))?.hint
