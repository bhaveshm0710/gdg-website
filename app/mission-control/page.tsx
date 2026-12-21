import type { Metadata } from 'next'
import { MissionControl } from '@/components/MissionControl'
import { SpacePage } from '@/components/SpacePage'

export const metadata: Metadata = {
	title: 'Mission Control',
	description: 'Event-day countdown, announcements and leaderboard.',
	robots: { index: false },
}

export default function MissionControlPage() {
	return (
		<SpacePage footer={false}>
			<MissionControl />
		</SpacePage>
	)
}
