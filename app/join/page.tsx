import { pageMetadata } from '@/lib/pageMetadata'
import Link from 'next/link'
import { PageTitle, SpacePage } from '@/components/SpacePage'
import { Paper } from '@/components/pixel'
import { APPLICATION_FORM, faq, recruitmentSteps } from '@/data/faq'

export const metadata = pageMetadata(
	'/join',
	'How to Join, Recruitment and FAQ',
	'How to join Google Developer Groups at VIT Pune: when recruitment opens, which domains you can apply for, and answers to common questions.',
)

const STEP_COLORS = ['px-blue', 'px-red', 'px-green']

export default function JoinPage() {
	return (
		<SpacePage>
			<PageTitle intro="You do not need experience. You need some time, and one domain you want to get good at.">
				Join the team
			</PageTitle>

			<div className="max-w-5xl mx-auto px-4 pb-28">
				<Paper className="p-6 sm:p-10">
					<h2 className="font-pixel text-4xl sm:text-5xl">How it works</h2>
					<ol className="mt-6">
						{recruitmentSteps.map((step, index) => (
							<li
								key={step.title}
								className="grid gap-2 border-b-2 border-dotted border-black/30 py-5 sm:grid-cols-[260px_1fr] sm:items-center"
							>
								<h3>
									<span className={`px ${STEP_COLORS[index % 3]}`}>
										{index + 1}. {step.title}
									</span>
								</h3>
								<p className="leading-relaxed">{step.text}</p>
							</li>
						))}
					</ol>
					{APPLICATION_FORM ? (
						<a
							href={APPLICATION_FORM}
							target="_blank"
							rel="noopener noreferrer"
							className="px mt-8 !text-3xl"
						>
							Open the form
						</a>
					) : (
						<p className="mt-8 max-w-xl leading-relaxed">
							<b>The form is closed right now.</b> We announce it in the{' '}
							<Link href="/newsletter" className="font-bold underline">
								newsletter
							</Link>{' '}
							and on Instagram,{' '}
							<a
								href="https://www.instagram.com/gdg.vitpune/"
								className="font-bold underline"
							>
								@gdg.vitpune
							</a>
							.
						</p>
					)}
				</Paper>

				<h2 className="font-pixel mt-20 text-5xl">People ask us</h2>
				<dl className="font-print mt-8 gap-x-14 md:columns-2">
					{faq.map((item) => (
						<div key={item.question} className="mb-8 break-inside-avoid">
							<dt className="font-pixel text-2xl text-[#ffde59]">
								{item.question}
							</dt>
							<dd className="mt-1 leading-relaxed text-white/90">
								{item.answer}
							</dd>
						</div>
					))}
				</dl>
			</div>
		</SpacePage>
	)
}
