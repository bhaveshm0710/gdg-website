import { pageMetadata } from '@/lib/pageMetadata'
import { PageTitle, SpacePage } from '@/components/SpacePage'
import { Arcade } from '@/components/arcade/Arcade'

export const metadata = pageMetadata(
	'/arcade',
	'Arcade',
	'Quick Math, Reaction Timer, Guess the Tech and Spot the Bug. Play and share your score.',
)

export default function ArcadePage() {
	return (
		<SpacePage>
			<PageTitle intro="Four games for the gap between two lectures. Your best scores stay in this browser.">
				Arcade
			</PageTitle>
			<Arcade />
		</SpacePage>
	)
}
