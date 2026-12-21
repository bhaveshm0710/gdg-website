import { pageMetadata } from '@/lib/pageMetadata'
import { PageTitle, SpacePage } from '@/components/SpacePage'
import { PatchBook } from '@/components/PatchBook'

export const metadata = pageMetadata(
	'/patches',
	'Mission Patches',
	'Collect a space patch at every GDG VIT Pune event.',
)

export default function PatchesPage() {
	return (
		<SpacePage>
			<PageTitle intro="Every event has its own patch. Come to the event, scan the code at the venue, and it lands here.">
				Mission patches
			</PageTitle>
			<PatchBook />
		</SpacePage>
	)
}
