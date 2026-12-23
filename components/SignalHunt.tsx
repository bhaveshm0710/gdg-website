'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { PatchArt, SIGNAL_PATCH } from '@/components/PatchArt'
import { Pixels } from '@/components/PixelArt'
import { STAR } from '@/components/Signal'
import { SIGNALS, nextHint, useSignals } from '@/lib/signals'
import { lockScroll, unlockScroll } from '@/lib/smoothScroll'
import { readStore, writeStore } from '@/lib/store'

const COLORS = ['#4f6dff', '#ff5757', '#ffde59', '#7ed957', '#ffffff']

/** The line at the bottom of the screen, and the patch when all five are found. */
export function SignalHunt() {
	const found = useSignals()
	const [note, setNote] = useState(false)
	const [won, setWon] = useState(false)
	const before = useRef(found.length)

	// Tell people about the hunt once, a little after the astronaut has said hello.
	// Whoever pressed "Hunt again" came for it, so they are told at the first scroll,
	// which the intro does not allow before it is over.
	useEffect(() => {
		if (found.length || readStore('hunt-told', false)) return
		const events = document.querySelector('#events')!
		const onScroll = () => {
			const tooEarly = readStore('hunter', false)
				? scrollY < innerHeight * 0.02
				: events.getBoundingClientRect().top > innerHeight * -0.6
			if (tooEarly) return
			removeEventListener('scroll', onScroll)
			writeStore('hunt-told', true)
			setNote(true)
		}
		addEventListener('scroll', onScroll, { passive: true })
		return () => removeEventListener('scroll', onScroll)
	}, [found.length])

	useEffect(() => {
		if (found.length === before.current) return
		before.current = found.length
		const timer = setTimeout(() => {
			if (found.length < SIGNALS.length) return setNote(true)
			setNote(false)
			setWon(true)
		}, 350)
		return () => clearTimeout(timer)
	}, [found.length])

	useEffect(() => {
		if (!note) return
		const timer = setTimeout(() => setNote(false), 7000)
		return () => clearTimeout(timer)
	}, [note, found.length])

	return (
		<>
			<div
				role="status"
				className="pointer-events-none fixed inset-x-3 bottom-4 z-[65] flex justify-center sm:inset-x-28"
			>
				{note && (
					<div className="hunt-note plate font-pixel pointer-events-auto flex items-center gap-4 py-1 pl-6 pr-4 text-xl leading-none">
						<div aria-hidden="true" className="hidden shrink-0 gap-1.5 sm:flex">
							{SIGNALS.map((signal, index) => (
								<svg
									key={signal.id}
									viewBox="0 0 9 9"
									width={18}
									height={18}
									shapeRendering="crispEdges"
								>
									<Pixels
										rows={STAR}
										color={index < found.length ? COLORS[index] : '#283438'}
									/>
								</svg>
							))}
						</div>
						<p className="py-1.5">
							{found.length
								? `Signal ${found.length} of ${SIGNALS.length}. `
								: 'We lost five signals. '}
							<span className="text-white/75">
								{found.length ? nextHint(found) : 'Catch the stars that glitch.'}
							</span>
						</p>
						<button
							type="button"
							aria-label="Close this note"
							onClick={() => setNote(false)}
							className="size-9 shrink-0 cursor-pointer text-2xl"
						>
							x
						</button>
					</div>
				)}
			</div>
			{won && <Won onClose={() => setWon(false)} />}
		</>
	)
}

function Won({ onClose }: { onClose: () => void }) {
	const ref = useRef<HTMLDialogElement>(null)

	useEffect(() => {
		ref.current?.showModal()
		lockScroll()
		return unlockScroll
	}, [])

	return (
		<dialog
			ref={ref}
			onClose={onClose}
			aria-labelledby="hunt-won"
			className="m-auto bg-transparent p-3 backdrop:bg-black/80"
		>
			<div className="plate max-w-md px-8 py-9 text-center font-print">
				<div className="patch-turn mx-auto w-44">
					<PatchArt patch={SIGNAL_PATCH} />
				</div>
				<h2 id="hunt-won" className="font-pixel mt-5 text-5xl">
					All five found
				</h2>
				<p className="mt-2 leading-relaxed text-white/90">
					The ship can hear Earth again. The Signal Hunter patch is yours, and
					your boarding pass now carries the stamp.
				</p>
				<div className="mt-6 flex flex-wrap justify-center gap-3">
					<Link href="/boarding-pass" className="px">
						Get my boarding pass
					</Link>
					<Link href="/patches" className="px px-metal">
						See my patches
					</Link>
					<button
						type="button"
						onClick={() => ref.current?.close()}
						className="px px-metal"
					>
						Back to the site
					</button>
				</div>
			</div>
		</dialog>
	)
}
