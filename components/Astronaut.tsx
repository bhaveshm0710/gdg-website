'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Pixels } from '@/components/PixelArt'
import { beep } from '@/lib/beep'
import { hideSignalsAgain, nextHint, useSignals } from '@/lib/signals'

export const ASTRONAUT = [
	'...wwwwwww...',
	'..wwwwwwwww..',
	'..wkkkkkkkw..',
	'.swkbbkkkkws.',
	'.swkbkkkkkws.',
	'..wkkkkkkkw..',
	'..swwwwwwws..',
	'...sssssss...',
	'.wwwwwwwwwww.',
	'wwswwbrywwsww',
	'wwswwwwwwwsww',
	'oo.wwwwwww.oo',
	'...sssssss...',
	'...www.www...',
	'...www.www...',
	'..oooo.oooo..',
]

// While waving, the left arm is lifted off the drawing and animated on its own
const ARMLESS = ASTRONAUT.map((row, y) => (y > 8 && y < 12 ? '..' + row.slice(2) : row))
const ARM = ['', '', '', '', 'oo', 'ww', 'ww', 'ww', 'ww']

let greeted = false // the welcome appears once per visit

const LINES = [
	'I only stepped out for some chai.',
	'The arcade is warmer than it is out here.',
	'My ship is busy towing the newsletter.',
	'Careful with that black hole. It bites back.',
]

/** An astronaut who drifts down the page while you scroll, and talks when you tap. */
export function Astronaut() {
	const found = useSignals()
	const [here, setHere] = useState(false)
	const [taps, setTaps] = useState(0)
	const [talking, setTalking] = useState(false)

	// Appears once most of the hero is gone. The drifting itself is CSS, see .astronaut
	useEffect(() => {
		const observer = new IntersectionObserver(
			([hero]) => setHere(hero.intersectionRatio < 0.3),
			{ threshold: 0.3 },
		)
		observer.observe(document.querySelector('#home')!)
		return () => observer.disconnect()
	}, [])

	// The welcome waits until the events reach the astronaut, so it never covers our mission
	// or the CTF poster above them
	useEffect(() => {
		if (greeted) return
		const observer = new IntersectionObserver(
			([events]) => {
				if (!events.isIntersecting || greeted) return
				greeted = true
				setTalking(true)
				observer.disconnect()
			},
			{ rootMargin: '1000% 0px -70%' }, // also when somebody jumps far down at once
		)
		observer.observe(document.querySelector('#events')!)
		return () => observer.disconnect()
	}, [])

	useEffect(() => {
		if (!talking) return
		const timer = setTimeout(() => setTalking(false), taps ? 8000 : 5000)
		return () => clearTimeout(timer)
	}, [talking, taps])

	// Every second tap helps with the hunt. With all five found, the first tap offers a new one.
	const hint = nextHint(found)
	const helps = taps % 2 === (hint ? 0 : 1)
	const waving = talking && taps === 0

	return (
		<div
			data-on={here}
			className="astronaut fixed top-0 -right-2 z-30 sm:right-1"
		>
			<button
				type="button"
				aria-label="Talk to the astronaut"
				onClick={() => {
					setTaps(taps + 1)
					setTalking(true)
					beep(440 + (taps % 4) * 110, 120)
				}}
				className="astronaut-body block cursor-pointer p-1"
			>
				<svg
					key={taps}
					aria-hidden="true"
					viewBox="0 0 13 16"
					width={39}
					height={48}
					shapeRendering="crispEdges"
					className={taps ? 'astronaut-flip' : 'overflow-visible'}
				>
					<Pixels rows={waving ? ARMLESS : ASTRONAUT} />
					{waving && (
						<g className="astronaut-wave">
							<Pixels rows={ARM} />
						</g>
					)}
				</svg>
			</button>
			<div
				role="status"
				className="pointer-events-none absolute right-full top-0 mr-2"
			>
				{waving && (
					<p className="astronaut-hello px px-white !block whitespace-nowrap !px-3 !pt-2 !pb-3 !text-left !text-[21px]">
						Welcome to the GDGVerse!
						<span className="mt-0.5 block text-lg leading-none text-[#3a4fd0]">Tap me, I talk.</span>
					</p>
				)}
				{talking && !waving && (
					<p className="px px-white !block w-56 !text-left !text-xl">
						{!helps ? (
							LINES[Math.floor((taps - 1) / 2) % LINES.length]
						) : hint ? (
							`Psst. ${hint}`
						) : (
							<>
								You caught all the stars.{' '}
								<Link href="/boarding-pass" className="pointer-events-auto underline">
									Get your boarding pass
								</Link>{' '}
								or{' '}
								<button
									type="button"
									onClick={() => {
										hideSignalsAgain()
										setTaps(taps + 1) // the next thing it says is the first hint
									}}
									className="pointer-events-auto cursor-pointer underline"
								>
									hunt again
								</button>
								.
							</>
						)}
					</p>
				)}
			</div>
		</div>
	)
}
