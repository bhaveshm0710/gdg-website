'use client'

import { useState } from 'react'
import Link from 'next/link'
import AndroidMascot from '@/components/AndroidMascot'
import { NewsletterCover } from '@/components/NewsletterCover'
import { NewsletterForm } from '@/components/NewsletterForm'
import { PageTitle, SpacePage } from '@/components/SpacePage'
import { Paper } from '@/components/pixel'
import { newsletters, type Newsletter } from '@/data/newsletters'

const WEEKLY_CONTENTS = [
	'Tech news',
	'Upcoming events',
	'AI/ML and Google updates',
	'Top arcade scores',
	'The trivia answer',
]

function Contents({ issue }: { issue: Newsletter }) {
	const lines =
		issue.contents ?? WEEKLY_CONTENTS.map((title) => ({ title, page: 0 }))
	return (
		<ul className="mt-4 text-[15px] leading-snug">
			{lines.map((line) => (
				<li
					key={line.title}
					className="flex gap-4 border-b-2 border-dotted border-black/30 py-2"
				>
					<span className="flex-1">{line.title}</span>
					{line.page > 0 && <span className="font-pixel">p{line.page}</span>}
				</li>
			))}
		</ul>
	)
}

const LABELS = ['px-blue', 'px-red', '', 'px-green']

export default function NewsletterPage() {
	const [excited, setExcited] = useState(false)
	const [latest, ...older] = [...newsletters].reverse()

	return (
		<SpacePage>
			<PageTitle intro="Every issue so far, newest on top. Click a cover to read it.">
				Newsletter
			</PageTitle>

			<div className="max-w-5xl mx-auto px-4">
				<Link href={`/newsletter/${latest.slug}`} className="group block">
					<Paper className="grid gap-8 p-6 sm:p-10 md:grid-cols-[300px_1fr]">
						<NewsletterCover issue={latest} />
						<div>
							<span className="px px-blue">Latest: {latest.edition}</span>
							<h2 className="font-pixel mt-5 text-5xl sm:text-6xl leading-none group-hover:underline decoration-4 underline-offset-4">
								{latest.title}
							</h2>
							<p className="mt-2 text-black/70">
								{latest.date}
								{latest.draft && ' (draft, not published)'}
							</p>
							<Contents issue={latest} />
						</div>
					</Paper>
				</Link>

				<div className="mt-14 grid gap-x-10 gap-y-14 md:grid-cols-2">
					{older.map((issue) => (
						<Link
							key={issue.id}
							href={`/newsletter/${issue.slug}`}
							className="group grid grid-cols-[120px_1fr] sm:grid-cols-[170px_1fr] gap-5"
						>
							<div className="transition-transform duration-150 group-hover:-translate-y-2">
								<NewsletterCover issue={issue} />
							</div>
							<div className="font-print [&_li]:border-white/35">
								<span
									className={`px !text-xl ${LABELS[issue.id % LABELS.length]}`}
								>
									{issue.edition}
								</span>
								<h2 className="font-pixel mt-3 text-3xl sm:text-4xl leading-none group-hover:underline underline-offset-4">
									{issue.title}
								</h2>
								<p className="mt-2 text-sm text-white/75">{issue.date}</p>
								<Contents issue={issue} />
							</div>
						</Link>
					))}
				</div>
			</div>

			<section className="relative mt-24 pb-72 px-4">
				{/* narrower than the page, so the mascot never covers the button */}
				<div className="max-w-5xl mx-auto lg:pr-72">
					<NewsletterForm onHoverChange={setExcited} />
				</div>
				<div className="absolute bottom-0 right-0 w-full pointer-events-none">
					<AndroidMascot isHappy={excited} emotion="neutral" />
				</div>
			</section>
		</SpacePage>
	)
}
