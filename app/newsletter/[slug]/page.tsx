import { notFound } from 'next/navigation'
import { newsletters, getDriveEmbedUrl } from '@/data/newsletters'
import { SpacePage } from '@/components/SpacePage'
import { pageMetadata } from '@/lib/pageMetadata'
import { WeeklyIssue } from '@/components/WeeklyIssue'

interface Props {
	params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
	return newsletters.map((n) => ({ slug: n.slug }))
}

export async function generateMetadata({ params }: Props) {
	const { slug } = await params
	const newsletter = newsletters.find((n) => n.slug === slug)
	if (!newsletter) return {}
	return pageMetadata(
		`/newsletter/${slug}`,
		`Newsletter ${newsletter.id}: ${newsletter.title}`,
		newsletter.description,
	)
}

export default async function NewsletterSlugPage({ params }: Props) {
	const { slug } = await params
	const newsletter = newsletters.find((n) => n.slug === slug)

	if (!newsletter) notFound()

	const { driveLink, weekly } = newsletter

	return (
		<SpacePage back={{ href: '/newsletter', label: 'All issues' }}>
			<div className="max-w-5xl mx-auto px-4 pb-24">
				<p className="font-pixel text-2xl text-[#ffde59]">
					{newsletter.edition}, {newsletter.date}
				</p>
				<h1 className="font-pixel mt-1 text-5xl sm:text-7xl leading-none">
					{newsletter.title}
				</h1>
				{newsletter.draft && (
					<p className="mt-4 font-print text-white/85">
						This is a draft. Visitors cannot open it yet.
					</p>
				)}
				{driveLink && (
					<p className="mt-4 font-print">
						<a
							href={driveLink}
							target="_blank"
							rel="noopener noreferrer"
							className="underline underline-offset-4"
						>
							Open the PDF in Drive
						</a>
					</p>
				)}

				<div className="mt-8">
					{weekly && <WeeklyIssue issue={weekly} />}
					{driveLink && (
						<div className="border-4 border-black">
							<div className="tiles" />
							<iframe
								src={getDriveEmbedUrl(driveLink)}
								className="block w-full bg-[#1e1f22]"
								style={{ height: '100vh', minHeight: '600px' }}
								allow="autoplay"
								title={newsletter.title}
							/>
						</div>
					)}
				</div>
			</div>
		</SpacePage>
	)
}
