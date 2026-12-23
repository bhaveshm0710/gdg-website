import { pageMetadata } from '@/lib/pageMetadata'
import { PageTitle, SpacePage } from '@/components/SpacePage'
import { BoardingPass } from '@/components/BoardingPass'

export const metadata = pageMetadata(
	'/boarding-pass',
	'Boarding Pass',
	'Put your name on a ticket from Earth to the Event Horizon and share it.',
)

export default function BoardingPassPage() {
	return (
		<SpacePage>
			<PageTitle intro="One seat, one way, from Earth to the Event Horizon. Type your name and it is yours.">
				Boarding pass
			</PageTitle>
			<BoardingPass />
		</SpacePage>
	)
}
