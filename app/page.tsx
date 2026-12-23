import type { Metadata } from 'next'
import { Home } from '@/components/Home'
import { PlainHome } from '@/components/PlainHome'

export const metadata: Metadata = { alternates: { canonical: '/' } }

export default function Page() {
	return <Home plainText={<PlainHome />} />
}
