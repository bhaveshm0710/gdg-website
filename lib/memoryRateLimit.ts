/** Small per-server limiter for routes that must work without Firebase. */
const hits = new Map<string, { count: number; resetAt: number }>()

export function allowRequest(key: string, max: number, windowMs = 60_000) {
	const now = Date.now()
	if (hits.size > 5000)
		for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k)

	const current = hits.get(key)
	if (!current || current.resetAt < now) {
		hits.set(key, { count: 1, resetAt: now + windowMs })
		return true
	}
	current.count++
	return current.count <= max
}

export const clientIp = (request: Request) =>
	request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
	request.headers.get('x-real-ip') ||
	'unknown'
