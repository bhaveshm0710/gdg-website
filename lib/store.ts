/** localStorage that never throws (private windows, blocked cookies, full storage). */
export function readStore<T>(key: string, fallback: T): T {
	if (typeof window === 'undefined') return fallback
	try {
		const value = localStorage.getItem(`gdg:${key}`)
		return value === null ? fallback : (JSON.parse(value) as T)
	} catch {
		return fallback
	}
}

export function writeStore(key: string, value: unknown) {
	try {
		localStorage.setItem(`gdg:${key}`, JSON.stringify(value))
	} catch {
		// not saved: the feature still works for this visit
	}
}
