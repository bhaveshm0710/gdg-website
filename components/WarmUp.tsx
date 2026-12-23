/* eslint-disable @next/next/no-img-element */
'use client'

import { Fragment, useEffect, useState } from 'react'
import { Linkedin } from 'lucide-react'

// All needed further down the page anyway, so nothing extra is downloaded
const PHOTO = '/media/hero-poster.jpg'
const LOGO = '/achievements/create.webp'

const GRAY = 'grayscale(100%) contrast(1.1)'

// The browser draws an effect in another way when it lies between two pixels, when it is
// resized, and when the bottom of the screen cuts through it. All of that happens while
// scrolling, so every sample is there once in each of these places.
const COPIES: React.CSSProperties[] = [
	{ top: 0 },
	{ top: 0, transform: 'translate(0.4px, 0.4px)' },
	{ top: 0, transform: 'translate(0.4px, 0.4px) scale(0.93)', willChange: 'transform' },
	{ top: 'calc(100% - 90px)', transform: 'translateY(0.3px)' },
]

// The group we are at, so the home page can go on where the intro stopped
let reached = -1

/**
 * The first time a browser meets a new kind of effect (a blur, a rounded photo, a glow) it
 * stops for a moment to prepare the graphics chip. On the home page that happened in the
 * middle of scrolling. So while people read the briefing, a small copy of every effect is
 * drawn in the corner, almost invisible, group by group. After that they are all ready.
 *
 * Added a new kind of effect to the home page? Add a small sample of it below.
 */
export function WarmUp({ paused }: { paused: boolean }) {
	const [step, setStep] = useState(reached)

	useEffect(() => {
		reached = step
	}, [step])

	useEffect(() => {
		new Image().src = LOGO
	}, [])

	useEffect(() => {
		if (paused || step >= STEPS.length) return
		let frame = 0
		const next = () => setStep(step + 1)
		if (step < 0) {
			// the samples need the photo, so begin when it is there
			const photo = new Image()
			photo.src = PHOTO
			photo.decode().then(next, next)
			return
		}
		// Wait until the browser has really shown this group, then let the intro breathe
		const timer = setTimeout(() => {
			frame = requestAnimationFrame(() => {
				frame = requestAnimationFrame(next)
			})
		}, 60)
		return () => {
			clearTimeout(timer)
			cancelAnimationFrame(frame)
		}
	}, [step, paused])

	if (paused || step < 0 || step >= STEPS.length) return null
	return (
		<div
			aria-hidden="true"
			className="pointer-events-none fixed inset-0 z-50 text-white opacity-[0.012]"
		>
			{STEPS[step]}
		</div>
	)
}

/**
 * For people who start the warp at once: the groups that are left are drawn on the home page,
 * after the title has arrived, as long as nobody has started to scroll.
 */
export function FinishWarmUp() {
	const [ready, setReady] = useState(false)

	useEffect(() => {
		const timer = setTimeout(() => setReady(scrollY < innerHeight / 4), 2500)
		return () => clearTimeout(timer)
	}, [])

	return <WarmUp paused={!ready} />
}

const inCopies = (samples: React.ReactNode) =>
	COPIES.map((style, index) => (
		<div
			key={index}
			className="absolute left-0 flex w-[900px] origin-top-left flex-wrap gap-1 bg-black/40 max-md:scale-[0.4]"
			style={style}
		>
			{samples}
		</div>
	))

const SMALL = [
	// hero: the dark side over the video, and the title
	<Fragment key="hero">
		<div className="relative h-10 w-16 overflow-hidden">
			<img src={PHOTO} alt="" className="h-full w-full object-cover" />
			<div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/50 to-black md:from-transparent" />
		</div>
		<p className="bg-gradient-to-br from-gray-100 to-gray-500 bg-clip-text text-2xl font-bold text-transparent drop-shadow-2xl">
			G
		</p>
		<Linkedin className="size-4" />
		<div className="size-4 bg-white/40 will-change-transform" />

		{/* mission */}
		<div className="glass h-28 w-52 rounded-2xl" />

		{/* events: a picture on the wheel */}
		<div className="h-20 w-32 will-change-transform" style={{ transform: 'scale(0.85)', opacity: 0.6 }}>
			<div className="relative h-full overflow-hidden rounded-2xl border border-white/40 bg-white/5 shadow-[0_0_40px_rgba(255,255,255,0.2)]">
				<img
					src={PHOTO}
					alt=""
					className="h-full w-full object-cover"
					style={{ filter: `${GRAY} brightness(0.8)` }}
				/>
				<div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
			</div>
		</div>
	</Fragment>,

	// events: the text card
	<Fragment key="card">
		<div className="h-[440px] w-[420px] rounded-3xl border border-white/10 bg-white/5 shadow-[0_20px_60px_rgba(0,0,0,0.5)] backdrop-blur-3xl" />

		{/* events: the poster and its button */}
		<div className="relative h-40 w-36 overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-[0_25px_80px_rgba(0,0,0,0.6)]">
			<div className="absolute inset-0 will-change-transform" style={{ filter: GRAY }}>
				<img src={PHOTO} alt="" className="absolute inset-0 h-full w-full object-cover" />
				<img src={PHOTO} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50 will-change-[opacity]" />
			</div>
			<div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />
			<div className="absolute inset-x-3 bottom-3 h-12 rounded-2xl border border-white/20 bg-white/5 text-xs font-bold opacity-90 backdrop-blur-lg">
				G
			</div>
		</div>
		<img src={PHOTO} alt="" className="h-9 w-14 object-cover" style={{ filter: GRAY }} />

		{/* photos that move or fade inside a rounded frame */}
		{[1, 0.5].map((opacity) => (
			<div key={opacity} className="size-16 overflow-hidden rounded-3xl border border-white/10">
				<img
					src={PHOTO}
					alt=""
					className="h-full w-full object-cover will-change-transform"
					style={{ opacity, transform: 'scale(1.05)' }}
				/>
			</div>
		))}
		<div className="size-10 overflow-hidden rounded-xl">
			<img src={PHOTO} alt="" className="h-full w-full object-cover" />
		</div>
	</Fragment>,

	// team and gallery
	<Fragment key="team">
		{/* a photo in a glass card, with a label on the photo */}
		<div className="relative h-44 w-40 overflow-hidden rounded-3xl border border-white/20 bg-white/10 backdrop-blur-xl">
			<div className="relative h-24 overflow-hidden">
				<img src={PHOTO} alt="" className="absolute inset-0 h-full w-full object-cover" />
				<img src="/gdg.png" alt="" className="absolute inset-0 h-1/2 w-full object-cover" />
				<div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
				<div className="absolute right-3 top-3 h-8 w-20 rounded-full border border-white/30 bg-white/20 text-xs backdrop-blur-md">
					G
				</div>
			</div>
			<div className="h-1 w-12 rounded-full bg-white/30" />
		</div>
		<img src="/gdg.png" alt="" className="h-9 w-14 object-cover" />
	</Fragment>,

	// trivia, buttons and plates
	<Fragment key="trivia">
		<div className="tiles w-32" />
		<div className="paper size-10" />
		<span className="px">G</span>

		{/* newsletter: the coloured clouds */}
		<div className="size-48 rounded-full bg-blue-500/20 blur-3xl will-change-transform" />

		{/* footer: the faint logo and the giant letters that fade out */}
		<img src="/gdg.png" alt="" className="w-40 opacity-10 blur-[1px]" />
		<div className="h-24 w-52 overflow-hidden mask-b-from-30%">
			<p className="text-[16rem] font-extrabold leading-[6rem] opacity-[22%]">G</p>
		</div>
	</Fragment>,
]

// Some effects are drawn in another way when they are large, so these have their real size
const LARGE = [
	// a photo that moves inside a round frame, once see-through and once not
	<Fragment key="frames">
		{[1, 0.5].map((opacity) => (
			<div
				key={opacity}
				className="absolute left-[30px] top-[60px] h-[400px] w-[600px] max-w-[80%] overflow-hidden rounded-2xl"
			>
				<img
					src={LOGO}
					alt=""
					className="h-full w-full rounded-2xl object-contain will-change-transform"
					style={{ opacity }}
				/>
			</div>
		))}

		{/* mission: the glass card, which starts at 90% of its size (the blur depends on it) */}
		<div className="absolute inset-x-4 top-24" style={{ opacity: 0.5, transform: 'scale(0.9)' }}>
			<div className="glass h-[350px] rounded-2xl" />
		</div>
		<div className="absolute inset-x-4 top-32">
			<div className="glass h-[350px] rounded-2xl" />
		</div>
	</Fragment>,

	<Fragment key="end">
		{/* newsletter: the white button while it fades in */}
		<div className="absolute left-32 top-32 will-change-[opacity]" style={{ opacity: 0.5 }}>
			<div className="h-14 w-60 rounded-xl bg-white shadow-lg" />
		</div>

		{/* footer: the shadow above it */}
		<div className="absolute inset-x-0 top-3/4 h-40 shadow-[0px_-17px_20px_2px_#00000024]" />
	</Fragment>,
]

// In the order in which they are needed on the page
const STEPS = [
	inCopies(SMALL[0]),
	LARGE[0],
	inCopies(SMALL[1]),
	LARGE[1],
	inCopies(SMALL[2]),
	inCopies(SMALL[3]),
]
