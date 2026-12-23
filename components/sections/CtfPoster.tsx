'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { CtfScene } from '@/components/CtfScene'
import { CTF_PAGE, ctf } from '@/data/ctf'
import { ctfAhead, registrationClosed, roundStatus } from '@/lib/ctf'
import { scrambleIn } from '@/lib/scramble'
import { useInBrowser } from '@/lib/useInBrowser'

/**
 * The announcement on the home page: the name, one paragraph and two buttons. Everything else is on
 * the page of the contest. It is gone once the contest is over.
 */
export function CtfPoster() {
	const [ahead] = useState(() => ctfAhead())
	const [closed] = useState(() => registrationClosed())
	const titleRef = useRef<HTMLSpanElement>(null)

	// The title is decoded when it comes on the screen, like the one at the top of the page
	useEffect(() => {
		const title = titleRef.current
		if (!title) return
		let tween: ReturnType<typeof scrambleIn>
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return
				observer.disconnect()
				tween = scrambleIn(title, 0, 1.6, {
					text: ctf.title,
					chars: '01{}<>/#',
					revealDelay: 0.3,
					speed: 0.3,
				})
			},
			{ rootMargin: '0px 0px -15% 0px' },
		)
		observer.observe(title.parentElement!)
		return () => {
			observer.disconnect()
			tween?.kill()
		}
	}, [])

	if (!ahead) return null

	return (
		<section id="ctf" className="relative px-4 pt-20 pb-4 lg:pt-28">
			<div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1fr_520px] lg:gap-14">
				<div>
					<h2 className="font-pixel relative text-balance text-7xl leading-[0.85] text-white sm:text-8xl xl:text-9xl">
						{/* keeps the room for the title while its letters change */}
						<span className="text-transparent">{ctf.title}</span>
						<span
							ref={titleRef}
							aria-hidden="true"
							className="scramble absolute inset-0"
						/>
					</h2>
					<p className="font-print mt-6 max-w-lg text-lg leading-relaxed text-white/85">
						{ctf.pitch}
					</p>
					<div className="mt-7 flex flex-wrap gap-3">
						{ctf.site ? (
							<CtfSiteLink label={closed ? 'Go to the contest' : 'Register now'} />
						) : (
							!closed && (
								// until the contest has its website, this says when registration opens
								<Link href={`${CTF_PAGE}#register`} className="px !text-3xl">
									Register now
								</Link>
							)
						)}
						<Link href={CTF_PAGE} className="px px-metal !text-3xl">
							Learn more
						</Link>
					</div>
				</div>
				<CtfScene />
			</div>
		</section>
	)
}

/** Leads to the contest's own website: to register before the contest, to play during it. */
function CtfSiteLink({ label }: { label: string }) {
	return (
		<a
			href={ctf.site}
			target="_blank"
			rel="noopener noreferrer"
			className="px !text-3xl"
		>
			{label}
		</a>
	)
}

/** The top of the /requiem page: the way to the contest, or the note that registration opens soon. */
export function CtfStatus({ className }: { className?: string }) {
	const closed = useInBrowser() && registrationClosed()

	return (
		<div className={className}>
			{(closed || !ctf.site) && (
				<p className="font-pixel text-3xl text-[#ee8a3c]">
					{closed ? 'Registration is closed' : 'Registration opens soon'}
				</p>
			)}
			{ctf.site && (
				<p className={closed ? 'mt-3' : undefined}>
					<CtfSiteLink label={closed ? 'Go to the contest' : 'Register now'} />
				</p>
			)}
		</div>
	)
}

/** Both rounds, side by side. */
export function CtfRounds({ className }: { className?: string }) {
	const inBrowser = useInBrowser()

	return (
		<div className={className}>
			<ol className="plate font-print grid sm:grid-cols-2">
				{ctf.rounds.map((round, index) => (
					<li
						key={round.name}
						className={`px-7 py-6 sm:px-10 ${index ? 'border-t-4 border-dotted border-white/25 sm:border-l-4 sm:border-t-0' : ''}`}
					>
						<p className="font-pixel flex flex-wrap justify-between gap-x-6 text-2xl">
							<span className="text-[#ffde59]">
								{round.name}, {round.where.toLowerCase()}
							</span>
							<span className="text-[#a9e7a0]">
								{inBrowser && roundStatus(round)}
							</span>
						</p>
						<h3 className="font-pixel mt-1 text-4xl leading-none sm:text-5xl">
							{round.dates}
						</h3>
						<p className="mt-3 leading-relaxed text-white/85">{round.what}</p>
					</li>
				))}
			</ol>
			{!ctf.datesFinal && (
				<p className="font-print mt-3 text-white/75">The dates are still tentative.</p>
			)}
		</div>
	)
}

/** The end of the /requiem page: the way to the contest's website, or where to hear about it. */
export function CtfRegister() {
	const closed = useInBrowser() && registrationClosed()

	return (
		<section id="register" className="mt-20 scroll-mt-6">
			<h2 className="font-pixel text-5xl sm:text-7xl">
				{closed
					? 'Registration is closed'
					: ctf.site
						? 'Register your team'
						: 'Registration opens soon'}
			</h2>
			<p className="font-print mt-4 max-w-xl text-lg leading-relaxed text-white/85">
				{closed ? (
					<>
						The teams are playing. Follow <Instagram /> to see who makes it.
					</>
				) : ctf.site ? (
					'The contest has its own website. You register there with your team, and you play there too.'
				) : (
					<>
						The link will be right here. We tell you when it opens in the{' '}
						<Link href="/newsletter#newsletter" className="font-bold underline">
							newsletter
						</Link>{' '}
						and on Instagram, <Instagram />. The other details, like the team size
						and the venue, go up on this page once they are final.
					</>
				)}
			</p>
			{ctf.site && (
				<p className="mt-7">
					<CtfSiteLink label={closed ? 'Go to the contest' : 'Register now'} />
				</p>
			)}
		</section>
	)
}

const Instagram = () => (
	<a
		href="https://www.instagram.com/gdg.vitpune/"
		className="font-bold underline"
	>
		@gdg.vitpune
	</a>
)
