import { pageMetadata } from '@/lib/pageMetadata'
import { PageTitle, SpacePage } from '@/components/SpacePage'
import { VerifyForm } from '@/components/VerifyForm'

export const metadata = pageMetadata(
	'/verify',
	'Verify a Certificate',
	'Check that a GDG VIT Pune certificate is genuine.',
)

export default function VerifyPage() {
	return (
		<SpacePage>
			<PageTitle intro="Check any certificate that says it came from GDG VIT Pune.">
				Is it real?
			</PageTitle>
			<div className="max-w-5xl mx-auto px-4 pb-32">
				<VerifyForm />
			</div>
		</SpacePage>
	)
}
