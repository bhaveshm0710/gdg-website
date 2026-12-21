import { createHash } from 'node:crypto'
import { NextResponse } from 'next/server'
import { allowRequest, clientIp } from '@/lib/memoryRateLimit'

export const runtime = 'nodejs'

/** Saves a device token. scripts/send-notification.mjs sends to everything saved here. */
export async function POST(request: Request) {
	if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID)
		return NextResponse.json(
			{ error: 'Notifications are not set up yet.' },
			{ status: 503 },
		)
	if (!allowRequest(`notify:${clientIp(request)}`, 5))
		return NextResponse.json({ error: 'Too many requests.' }, { status: 429 })

	const body = await request.json().catch(() => null)
	const token = body?.token
	if (typeof token !== 'string' || !/^[\w:.-]{50,4096}$/.test(token))
		return NextResponse.json({ error: 'Invalid token.' }, { status: 400 })

	try {
		const [{ doc, setDoc, Timestamp }, { db }] = await Promise.all([
			import('firebase/firestore'),
			import('@/app/lib/firebase'),
		])
		// the hash as the id means the same phone is never saved twice
		const id = createHash('sha256').update(token).digest('hex')
		await setDoc(doc(db, 'notify_tokens', id), {
			token,
			savedAt: Timestamp.now(),
		})
		return NextResponse.json({ success: true }, { status: 201 })
	} catch (error) {
		console.error('Notify API error:', error)
		return NextResponse.json({ error: 'Could not save.' }, { status: 500 })
	}
}
