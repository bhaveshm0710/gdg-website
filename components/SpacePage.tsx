import { Footer } from '@/components/sections/Footer'
import { AskGdg } from '@/components/AskGdg'
import { BackLink } from '@/components/pixel'

/** The pixel space scene behind the newsletter and every page we added. */
export function SpacePage({
	children,
	footer = true,
	back = { href: '/', label: 'Home' },
}: {
	children: React.ReactNode
	footer?: boolean
	back?: { href: string; label: string }
}) {
	return (
		<main className="min-h-screen bg-black text-white relative overflow-hidden">
			<div
				className="fixed inset-0 bg-cover bg-center opacity-60"
				style={{ backgroundImage: "url('/1.gif')", imageRendering: 'pixelated' }}
			/>
			<div className="absolute top-5 left-4 sm:left-6 z-50">
				<BackLink {...back} />
			</div>
			<div className="relative z-10 pt-24">{children}</div>
			{footer && (
				<>
					<AskGdg inHeader />
					<Footer isNewsletterPage />
				</>
			)}
		</main>
	)
}

export function PageTitle({
	children,
	intro,
}: {
	children: React.ReactNode
	intro?: React.ReactNode
}) {
	return (
		<header className="max-w-5xl mx-auto px-4 mb-10">
			<h1 className="font-pixel text-balance text-6xl sm:text-8xl text-white">{children}</h1>
			{intro && (
				<p className="font-print mt-3 text-lg text-white/85 max-w-xl">{intro}</p>
			)}
		</header>
	)
}
