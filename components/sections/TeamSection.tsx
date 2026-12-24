'use client'

import { type CSSProperties, memo, useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { RoundArrow } from '@/components/RoundArrow'
import { Signal } from '@/components/Signal'
import {
	DOMAINS,
	type Domain,
	fullRole,
	groupByDomain,
	teamMembers,
	type TeamMember,
} from '@/data/team'
import { useOnScreen } from '@/lib/useOnScreen'
import { stepsAway, useSwipe } from '@/lib/useSwipe'

// The trip starts at the sun, where the leads are. After that every domain is a planet.
const stops = groupByDomain(teamMembers)
const COUNT = stops.length

// How long the rocket stays at a stop, and how long it waits when a visitor is busy there
const STAY_MS = 4500
const BUSY_MS = 12000

const SITES = [
	['linkedin', 'LinkedIn'],
	['github', 'GitHub'],
] as const

/** media/planets.png has all planets next to each other, in the order of DOMAINS. */
function Planet({ domain }: { domain: Domain }) {
	const number = Object.keys(DOMAINS).indexOf(domain) - 1
	return (
		<span
			aria-hidden="true"
			className={domain === 'leads' ? 'sun' : 'planet'}
			style={{ '--planet': number } as CSSProperties}
		/>
	)
}

type PersonProps = {
	member: TeamMember
	/** False as long as the photo may wait. */
	photo: boolean
	/** Loads the photo together with the page, not only when the section is near. */
	early: boolean
}

// memo: nobody has to be drawn again when the rocket flies on
const Person = memo(function Person({ member, photo, early }: PersonProps) {
	const { name, role, image, hoverImage } = member
	const [asked, setAsked] = useState(photo)
	if (photo && !asked) setAsked(true) // a photo that is there stays there
	return (
		<li className="person">
			<div className="person-photo">
				{asked && (
					<Image
						src={image}
						alt={`${name}, ${fullRole(member)} at GDG VIT Pune`}
						fill
						sizes="240px"
						loading={early ? 'eager' : 'lazy'}
						draggable={false}
					/>
				)}
				{asked && hoverImage && (
					<Image
						src={hoverImage}
						alt=""
						fill
						sizes="240px"
						draggable={false}
						className="person-second"
					/>
				)}
				{/* bright with a link, and dimmer as long as there is none in data/team.ts */}
				{SITES.map(([site, title]) =>
					member[site] ? (
						<a
							key={site}
							href={member[site]}
							target="_blank"
							rel="noopener noreferrer"
							aria-label={`${name} on ${title}`}
							draggable={false}
							className="person-link"
							data-site={site}
						/>
					) : (
						<span
							key={site}
							title={`${title} link coming soon`}
							className="person-link"
							data-site={site}
						/>
					),
				)}
			</div>
			<p className="person-name">{name}</p>
			<p className="person-role">{role}</p>
		</li>
	)
})

/**
 * The team as a trip through space. In the row below, a rocket flies from the sun to one planet
 * after the other, and every domain has the whole stage for a few seconds, so everybody is seen in
 * a large photo. Visitors can also choose a stop: with the arrows, by swiping, or in that row.
 */
export function TeamSection() {
	const ref = useRef<HTMLDivElement>(null)
	const onScreen = useOnScreen(ref, { rootMargin: '-30% 0px' })
	const [{ active, back }, setStop] = useState({ active: 0, back: false })
	const busyUntil = useRef(0)
	const [allPhotos, setAllPhotos] = useState(false)

	const stay = () => {
		busyUntil.current = performance.now() + BUSY_MS
	}
	const flyTo = useCallback(
		(next: number) =>
			setStop((now) => ({
				active: next,
				back: next === now.active ? now.back : next < now.active,
			})),
		[],
	)
	const { rowRef, dragged, area } = useSwipe((by) => flyTo((active + by + COUNT) % COUNT))

	// So that nobody on a slow connection has to wait, the leads load with the page. Then come the
	// photos of this stop and the ones next to it, and a moment later all the others.
	useEffect(() => {
		if (!onScreen) return
		const timer = setTimeout(() => setAllPhotos(true), 1500)
		return () => clearTimeout(timer)
	}, [onScreen])

	// On to the next stop, but not while a visitor is busy with this one
	useEffect(() => {
		if (!onScreen || matchMedia('(prefers-reduced-motion: reduce)').matches) return
		let timer: ReturnType<typeof setTimeout>
		const go = () => {
			const wait = busyUntil.current - performance.now()
			if (wait > 0) timer = setTimeout(go, wait)
			else flyTo((active + 1) % COUNT)
		}
		timer = setTimeout(go, STAY_MS)
		return () => clearTimeout(timer)
	}, [onScreen, active, flyTo])

	const before = (active - 1 + COUNT) % COUNT
	const after = (active + 1) % COUNT

	return (
		<section
			id="team"
			className="relative select-none overflow-x-clip px-4 pb-12 pt-16 min-[600px]:pt-10"
			onClick={stay}
			onKeyDown={(e) => {
				stay()
				if (e.key === 'ArrowLeft') flyTo(before)
				if (e.key === 'ArrowRight') flyTo(after)
			}}
			// a page that scrolls under a resting mouse does not count as busy
			onPointerMove={(e) => {
				if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) stay()
			}}
		>
			<Signal id="team" className="left-[5%] top-5 lg:left-[14%] lg:top-20" />
			<h2 className="relative z-10 text-center text-4xl font-bold text-white md:text-5xl">
				Meet Our Team
			</h2>
			<p className="relative z-10 mt-2 text-center text-white/70 md:text-lg">
				The brilliant minds behind our success
			</p>

			<div ref={ref}>
				<div className="relative z-10 mx-auto mt-6 flex max-w-lg items-center gap-3">
					<RoundArrow
						back
						label={`Back to ${stops[before].title}`}
						onClick={() => flyTo(before)}
					/>
					<div className="flex-1 text-center">
						<p className="font-pixel text-xl leading-none text-[#ffa961]">
							Stop {active + 1} of {COUNT}
						</p>
						<h3 className="mt-1 text-xl font-bold text-white sm:text-3xl">
							{stops[active].title}
						</h3>
					</div>
					<RoundArrow label={`On to ${stops[after].title}`} onClick={() => flyTo(after)} />
				</div>

				<div
					className="mt-4 cursor-grab touch-pan-y active:cursor-grabbing"
					{...area}
					onClickCapture={(e) => {
						if (dragged.current) e.preventDefault()
					}}
				>
					<div ref={rowRef} className="tour transition-transform duration-300 ease-out">
						{stops.map(({ domain, title, members }, index) => {
							const away = stepsAway(index, active, COUNT)
							return (
								<div
									key={domain}
									className="stop"
									data-three={members.length > 2 || undefined}
									aria-label={title}
									aria-hidden={away !== 0}
									// the next one waits on the right, the last one leaves to the left
									style={{ transform: `translateX(${Math.sign(away) * 90}px)` }}
								>
									<ul>
										{members.map((member) => (
											<Person
												key={member.name}
												member={member}
												photo={allPhotos || Math.abs(away) <= 1}
												early={index === 0}
											/>
										))}
									</ul>
								</div>
							)
						})}
					</div>
				</div>

				{/* the whole route, to jump to any stop */}
				<div className="route" style={{ '--stops': COUNT } as CSSProperties}>
					<span
						className="route-rocket"
						aria-hidden="true"
						style={{ transform: `translateX(${active * 100}%) scaleX(${back ? -1 : 1})` }}
					/>
					{stops.map(({ domain, title }, index) => (
						<button
							key={domain}
							type="button"
							aria-label={title}
							aria-current={index === active}
							onClick={() => flyTo(index)}
						>
							<Planet domain={domain} />
							<span className="route-name">{title}</span>
						</button>
					))}
				</div>
			</div>
		</section>
	)
}
