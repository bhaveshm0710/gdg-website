import { NextResponse } from 'next/server'
import { certificates } from '@/data/certificates'
import { allowRequest, clientIp } from '@/lib/memoryRateLimit'
import { withoutHiddenSamples } from '@/lib/samples'

const tidy = (id: string) => id.trim().toUpperCase().replace(/\s+/g, '')

export async function GET(request: Request) {
	// slows down anyone trying IDs one after another
	if (!allowRequest(`certificate:${clientIp(request)}`, 20))
		return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

	const id = tidy(new URL(request.url).searchParams.get('id') ?? '')
	const found = withoutHiddenSamples(certificates).find(
		(certificate) => tidy(certificate.id) === id,
	)
	return found
		? NextResponse.json(found)
		: NextResponse.json({ error: 'Not found' }, { status: 404 })
}
