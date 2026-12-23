/* eslint-disable @next/next/no-img-element */
'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
	ArrowRight,
	Calendar,
	CalendarPlus,
	ChevronLeft,
	ChevronRight,
} from 'lucide-react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { EVENT_CATEGORIES, type Event } from '@/data/events'
import {
	eventDate,
	googleCalendarUrl,
	isPast,
	pastEvents,
	upcomingEvents,
} from '@/lib/events'
import { cn } from '@/lib/utils'
import { generateRandomColorSequence } from '@/lib/colorUtils'
import { scrollToElement } from '@/lib/smoothScroll'
import { NextEvent } from './NextEvent'

const isPhoneSize = () =>
	typeof window !== 'undefined' && window.innerWidth < 1024

// The wheel was designed with six cards on the circle. Keeping that spacing means
// it looks the same however many events are added.
const CARDS_ON_CIRCLE = 6

function cardPosition(offset: number) {
	const angle = (offset / CARDS_ON_CIRCLE) * Math.PI * 2
	const circleRadius = 180
	const distance = Math.abs(offset)
	return {
		x: Math.cos(angle) * circleRadius - 300,
		y: Math.sin(angle) * circleRadius,
		scale: Math.max(0.65, 1 - distance * 0.15),
		// beyond half a turn the cards would come round again, so fade them out
		opacity:
			Math.max(0.2, 1 - distance * 0.5) *
			Math.min(1, Math.max(0, 3.5 - distance)),
		zIndex: Math.round(100 - distance * 10),
	}
}

function EventFacts({
	event,
	className,
	compact = false,
}: {
	event: Event
	className?: string
	compact?: boolean
}) {
	const facts = [
		['Duration', event.experience],
		['Participants', event.participants],
		['Venue', event.location],
	].filter(([, value]) => value) as [string, string][]

	return (
		<div
			className={cn(
				'grid',
				compact ? 'grid-cols-2 gap-x-4 gap-y-3' : 'gap-6',
				!compact &&
					['', 'grid-cols-1', 'grid-cols-2', 'grid-cols-[auto_auto_minmax(6rem,1fr)] gap-5'][
						facts.length
					],
				className,
			)}
		>
			{facts.map(([label, value]) => (
				<div
					key={label}
					className={cn(
						'min-w-0',
						// the venue is the long one: give it a full row on phones
						compact && label === 'Venue' && 'col-span-2',
					)}
				>
					<div
						className={cn(
							'text-xs text-white/50 font-bold tracking-widest uppercase',
							compact ? 'mb-1' : 'mb-2',
						)}
					>
						{label}
					</div>
					<h3
						className={cn(
							'font-black text-white break-words',
							label === 'Venue'
								? compact
									? 'text-base'
									: 'text-lg'
								: compact
									? 'text-xl'
									: 'text-2xl uppercase',
						)}
					>
						{value}
					</h3>
				</div>
			))}
		</div>
	)
}

/** The part that used to be a section of its own: ranks, prize pools, recognition. */
function Highlights({ event, className }: { event: Event; className?: string }) {
	if (!event.highlights) return null
	return (
		<ul className={cn('text-white font-semibold', className)}>
			{event.highlights.map((line) => (
				<li key={line} className="flex gap-2">
					<span aria-hidden="true" className="opacity-50">
						→
					</span>
					{line}
				</li>
			))}
		</ul>
	)
}

function EventLinks({ event, past }: { event: Event; past: boolean }) {
	const button =
		'flex-1 py-3 px-4 rounded-2xl border backdrop-blur-lg text-white text-sm font-bold tracking-wider uppercase transition-all active:scale-95 hover:-translate-y-1 hover:border-white/60 hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] flex items-center justify-center gap-2'
	return (
		<div className="flex flex-wrap gap-3">
			{!past && event.registrationLink && (
				<a
					href={event.registrationLink}
					target="_blank"
					rel="noopener noreferrer"
					className={cn(button, 'border-white/20 bg-white/5')}
				>
					Register
				</a>
			)}
			{!past && (
				<a
					href={googleCalendarUrl(event)}
					target="_blank"
					rel="noopener noreferrer"
					aria-label="Add to Google Calendar"
					title="Add to Google Calendar"
					className={cn(button, 'flex-none border-white/20 bg-white/5')}
				>
					<CalendarPlus size={18} />
				</a>
			)}
			{event.detailsLink && (
				<a
					href={event.detailsLink}
					target="_blank"
					rel="noopener noreferrer"
					className={cn(button, 'border-white/30 bg-white/10')}
				>
					Details <ArrowRight size={16} />
				</a>
			)}
		</div>
	)
}

export function Events() {
	const [allEvents] = useState(() => [...upcomingEvents(), ...pastEvents()])
	const [category, setCategory] = useState<string>('All')
	const events = useMemo(
		() =>
			category === 'All'
				? allEvents
				: allEvents.filter((event) => event.category === category),
		[allEvents, category],
	)
	const [activeIndex, setActiveIndex] = useState(0)
	const [atStart, setAtStart] = useState(true)
	const [isMobile, setIsMobile] = useState(isPhoneSize)
	const wheelRef = useRef<HTMLDivElement>(null)
	const cardRefs = useRef<(HTMLDivElement | null)[]>([])
	const touchStartX = useRef(0)
	const touchEndX = useRef(0)

	// it'll generate random colors on mount ensuring no adj colors are the same
	const eventColors = useMemo(
		() => generateRandomColorSequence(events.length),
		[events.length],
	)

	useEffect(() => {
		const checkMobile = () => setIsMobile(isPhoneSize())
		window.addEventListener('resize', checkMobile)
		return () => window.removeEventListener('resize', checkMobile)
	}, [])

	// The wheel. Scroll events only ask for a frame; each frame moves the cards
	// directly, and React re-renders only when a different event becomes active.
	useEffect(() => {
		const wheel = wheelRef.current
		if (isMobile || !wheel) return

		const last = events.length - 1
		// the wheel lets go this much before the end of the section
		const space = parseFloat(getComputedStyle(wheel).paddingBottom)
		let frame = 0
		let previousTime = 0
		let position = NaN

		const tick = (time: number) => {
			const rect = wheel.getBoundingClientRect()
			const range = rect.height - window.innerHeight - space
			const progress = Math.min(Math.max(-rect.top / range, 0), 1)
			const goal = progress * last
			// Same half-second ease-out the cards always had
			const ease = 1 - Math.exp(-Math.min(time - previousTime, 64) / 110)
			previousTime = time
			position = Number.isNaN(position)
				? goal
				: position + (goal - position) * ease
			const settled = Math.abs(goal - position) < 0.001
			if (settled) position = goal

			// On smaller laptops the container starts at the screen edge, which cut
			// the active card off; nudge the circle just enough to show all of it.
			const width = window.innerWidth
			const nudge = width < 1280 ? 124 : width < 1400 ? 64 : 0
			cardRefs.current.forEach((card, index) => {
				if (!card) return
				const { x, y, scale, opacity, zIndex } = cardPosition(
					index - position,
				)
				card.style.transform = `translate(-50%, -50%) translate(${x + nudge}px, ${y}px) scale(${scale})`
				card.style.opacity = String(opacity)
				card.style.zIndex = String(zIndex)
				card.style.visibility = opacity === 0 ? 'hidden' : 'visible'
			})

			setActiveIndex(Math.round(goal))
			setAtStart(progress <= 0.1)
			frame = settled ? 0 : requestAnimationFrame(tick)
		}

		const requestTick = () => {
			if (frame) return
			previousTime = performance.now()
			frame = requestAnimationFrame(tick)
		}

		requestTick()
		window.addEventListener('scroll', requestTick, { passive: true })
		window.addEventListener('resize', requestTick)
		return () => {
			cancelAnimationFrame(frame)
			window.removeEventListener('scroll', requestTick)
			window.removeEventListener('resize', requestTick)
		}
	}, [events, isMobile])

	const chooseCategory = (next: string) => {
		setCategory(next)
		setActiveIndex(0)
		// The section got shorter or longer: go to its start and let the pinned
		// sections below measure their positions again.
		requestAnimationFrame(() => {
			if (!isMobile && wheelRef.current)
				scrollToElement(wheelRef.current, { immediate: true, offset: 160 })
			ScrollTrigger.refresh()
		})
	}

	const active = events[Math.min(activeIndex, events.length - 1)]
	const activePast = isPast(active)

	const filters = (
		<div
			role="group"
			aria-label="Filter events"
			className="flex gap-2 overflow-x-auto hide-scrollbar px-4 lg:pl-32 lg:pr-0 xl:justify-center xl:pl-0"
		>
			{['All', ...EVENT_CATEGORIES].map((name) => (
				<button
					key={name}
					type="button"
					aria-pressed={category === name}
					disabled={
						name !== 'All' &&
						!allEvents.some((event) => event.category === name)
					}
					onClick={() => chooseCategory(name)}
					className={cn(
						'flex-shrink-0 px !px-3 !pt-1 !pb-2 !text-xl',
						category === name
							? ''
							: 'px-metal',
					)}
				>
					{name}
				</button>
			))}
		</div>
	)

	const handleTouchStart = (e: React.TouchEvent) => {
		touchStartX.current = e.touches[0].clientX
		touchEndX.current = e.touches[0].clientX
	}

	const handleTouchMove = (e: React.TouchEvent) => {
		touchEndX.current = e.touches[0].clientX
	}

	const handleTouchEnd = () => {
		const diff = touchStartX.current - touchEndX.current
		const threshold = 50

		if (Math.abs(diff) > threshold) {
			if (diff > 0 && activeIndex < events.length - 1) {
				setActiveIndex(activeIndex + 1)
			} else if (diff < 0 && activeIndex > 0) {
				setActiveIndex(activeIndex - 1)
			}
		}
	}

	const goToPrevious = (e: React.MouseEvent | React.TouchEvent) => {
		e.stopPropagation()
		setActiveIndex((prev) => Math.max(0, prev - 1))
	}

	const goToNext = (e: React.MouseEvent | React.TouchEvent) => {
		e.stopPropagation()
		setActiveIndex((prev) => Math.min(events.length - 1, prev + 1))
	}

	const handleDotClick = (
		e: React.MouseEvent | React.TouchEvent,
		index: number,
	) => {
		e.stopPropagation()
		setActiveIndex(index)
	}

	return (
		<div id="events">
			<NextEvent />
			<div
				ref={wheelRef}
				className="relative pt-20 lg:pt-40 pb-10 lg:pb-32"
				style={{
					height: isMobile
						? 'auto'
						: `${100 + Math.max(events.length - 1, 1) * 50}vh`,
				}}
			>
			{!isMobile && (
				<div
					className="absolute top-20 left-0 right-0 z-50 flex justify-center transition-opacity duration-500 pointer-events-none"
					style={{ opacity: atStart ? 1 : 0 }}
				>
					<h2 className="text-4xl md:text-8xl font-black text-white tracking-tighter">
						EVENTS
					</h2>
				</div>
			)}

			<div
				className={`${
					isMobile
						? 'relative overflow-visible'
						: 'sticky top-0 h-screen overflow-hidden pt-10'
				} flex items-center justify-center`}
			>
				{!isMobile && (
					<div className="absolute top-6 left-0 right-0 z-[60]">
						{filters}
					</div>
				)}
				<div className="container mx-auto px-4">
					{/* Mobile Swipeable Carousel */}
					{isMobile ? (
						<div className="mb-8">
							<h2 className="text-4xl font-black text-white tracking-tighter mb-6 text-center">
								EVENTS
							</h2>
							<div className="-mx-4 mb-6">{filters}</div>
							<div className="relative">
								<div
									className="overflow-hidden"
									style={{ pointerEvents: 'none' }}
									onTouchStart={handleTouchStart}
									onTouchMove={handleTouchMove}
									onTouchEnd={handleTouchEnd}
								>
									<div
										className="flex transition-transform duration-300 ease-out"
										style={{
											transform: `translateX(-${
												activeIndex * 100
											}%)`,
											pointerEvents: 'auto',
										}}
									>
										{events.map((event, eventIndex) => (
											<div
												key={event.id}
												className="w-full flex-shrink-0 px-4"
											>
												{/* at least 600 px; the longest text decides, and all cards follow */}
												<div className="relative flex h-full min-h-[600px] flex-col justify-end rounded-3xl overflow-hidden border border-white/10 bg-white/5 shadow-[0_25px_80px_rgba(0,0,0,0.6)]">
													<img
														src={event.image}
														alt=""
														loading="lazy"
														decoding="async"
														className="absolute inset-0 w-full h-full object-cover"
														style={{
															filter: 'grayscale(100%) contrast(1.1)',
														}}
													/>
													{/* more text reaches higher up, so the dark part does too */}
													<div
														className={cn(
															'absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent',
															event.highlights && 'via-black/85 via-75%',
														)}
													/>

													<div className="relative p-6">
													<h3 
														className="text-4xl font-black mb-2 leading-tight"
														style={{ color: eventColors[eventIndex] }}
													>
															{event.title}
														</h3>
														<p className="text-lg italic font-light text-white/70 mb-4 uppercase">
															{event.subtitle}
														</p>

														<p className="text-white/80 leading-relaxed mb-4 text-sm">
															{isPast(event)
																? (event.recap ??
																	event.description)
																: event.description}
														</p>
														<Highlights
															event={event}
															className="-mt-1 mb-4 text-sm leading-relaxed"
														/>

														<div className="flex items-center gap-2 mb-5 text-white/80">
															<Calendar size={18} />
															<span className="text-sm font-semibold">
																{eventDate(event)}
															</span>
														</div>

														<EventFacts
															event={event}
															compact
															className="mb-5 pb-5 border-b border-white/10"
														/>
														<EventLinks
															event={event}
															past={isPast(event)}
														/>
													</div>
												</div>
											</div>
										))}
									</div>
								</div>

								{/* Navigation Controls */}
								<div
									className="flex items-center justify-center gap-4 mt-6 relative z-50"
									style={{
										pointerEvents: 'auto',
										touchAction: 'manipulation',
									}}
								>
									{/* Previous Button */}
									<button
										type="button"
										onClick={goToPrevious}
										onTouchEnd={(e) => {
											e.preventDefault()
											goToPrevious(e)
										}}
										disabled={activeIndex === 0}
										className={`p-3 rounded-full border transition-all select-none ${
											activeIndex === 0
												? 'border-white/10 bg-white/5 text-white/30 cursor-not-allowed'
												: 'border-white/30 bg-white/10 text-white hover:bg-white/20 hover:border-white/50 active:scale-95'
										}`}
										style={{ touchAction: 'manipulation' }}
									>
										<ChevronLeft size={24} />
									</button>

									{/* Dots Indicator */}
									<div className="flex gap-2">
										{events.map((_, index) => (
											<button
												key={index}
												type="button"
												onClick={(e) =>
													handleDotClick(e, index)
												}
												onTouchEnd={(e) => {
													e.preventDefault()
													handleDotClick(e, index)
												}}
												className={`h-2 rounded-full transition-all duration-300 select-none ${
													index === activeIndex
														? 'w-8 bg-white'
														: 'w-2 bg-white/30'
												}`}
												style={{
													touchAction: 'manipulation',
												}}
											/>
										))}
									</div>

									{/* Next Button */}
									<button
										type="button"
										onClick={goToNext}
										onTouchEnd={(e) => {
											e.preventDefault()
											goToNext(e)
										}}
										disabled={
											activeIndex === events.length - 1
										}
										className={`p-3 rounded-full border transition-all select-none ${
											activeIndex === events.length - 1
												? 'border-white/10 bg-white/5 text-white/30 cursor-not-allowed'
												: 'border-white/30 bg-white/10 text-white hover:bg-white/20 hover:border-white/50 active:scale-95'
										}`}
										style={{ touchAction: 'manipulation' }}
									>
										<ChevronRight size={24} />
									</button>
								</div>
							</div>
						</div>
					) : (
						/* Desktop Layout */
						<div className="grid grid-cols-[200px_1.35fr_1fr] gap-8 xl:grid-cols-[320px_1fr_1fr] xl:gap-12 items-center max-w-7xl mx-auto pr-8 min-[1400px]:pr-0">
							{/* Left: Rotating Carousel */}
							<div className="relative h-[600px] flex items-center justify-center translate-x-2">
								<div className="relative w-full h-full">
									{events.map((event, index) => {
										const isActive = index === activeIndex

										return (
											<div
												key={event.id}
												ref={(el) => {
													cardRefs.current[index] = el
												}}
												className="absolute left-1/2 top-1/2 w-56 h-36 will-change-transform"
											>
												<div
													className={`relative h-full rounded-2xl overflow-hidden border transition-all duration-300 ${
														isActive
															? 'border-white/40 shadow-[0_0_40px_rgba(255,255,255,0.2)]'
															: 'border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)]'
													} bg-white/5 hover:border-white/60 hover:shadow-[0_0_30px_rgba(255,255,255,0.3)]`}
												>
													<img
														src={event.image}
														alt=""
														decoding="async"
														className="w-full h-full object-cover"
														style={{
															filter: 'grayscale(100%) contrast(1.1) brightness(0.8)',
														}}
													/>
													<div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
													<div className="absolute bottom-0 left-0 right-0 p-4">
														<div className="text-xs text-white/60 font-bold tracking-widest mb-1">
															{String(
																index + 1,
															).padStart(2, '0')}
															.
														</div>
														<div className="text-sm font-bold text-white tracking-wider">
															{event.title}
														</div>
													</div>
												</div>
											</div>
										)
									})}
								</div>
							</div>

							{/* Center: Content Card */}
							<div className="relative">
								<div className="relative p-8 [@media(max-height:720px)]:p-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-3xl shadow-[0_20px_60px_rgba(0,0,0,0.5)] transition-all duration-300 hover:border-white/30 hover:shadow-[0_0_40px_rgba(255,255,255,0.15)]">
									<div className="flex items-center gap-3 mb-4 text-xs font-bold uppercase tracking-widest text-white/60">
										<span>{activePast ? 'Past' : 'Upcoming'}</span>
										<span aria-hidden="true">/</span>
										<span>{active.category}</span>
									</div>

									<h3
										className="text-2xl md:text-4xl xl:text-5xl [@media(max-height:720px)]:text-4xl font-black mb-3 leading-tight"
										style={{
											color: eventColors[
												Math.min(
													activeIndex,
													events.length - 1,
												)
											],
										}}
									>
										{active.title}
									</h3>
									<p className="text-sm md:text-lg italic font-light text-white/70 mb-6 uppercase">
										{active.subtitle}
									</p>

									<div className="mb-6">
										<div className="text-xs text-white/50 font-bold tracking-widest mb-2 uppercase">
											{activePast ? 'What happened' : 'Event Details'}
										</div>
										<p className="text-white/80 leading-relaxed">
											{activePast
												? (active.recap ??
													active.description)
												: active.description}
										</p>
										<Highlights
											event={active}
											className="mt-3 leading-relaxed"
										/>
									</div>

									<EventFacts
										event={active}
										className="pt-6 border-t border-white/10"
									/>
								</div>
							</div>

							{/* Right: Preview Card */}
							<div className="relative w-full max-w-md mx-auto">
								<div className="relative h-[min(650px,calc(100vh-180px))] rounded-3xl overflow-hidden border border-white/10 bg-white/5 shadow-[0_25px_80px_rgba(0,0,0,0.6)] transition-all duration-300 hover:border-white/30 hover:shadow-[0_0_50px_rgba(255,255,255,0.2)]">
									{/* The next and the previous poster wait underneath, already
									    loaded, so one fades into the other */}
									<div
										className="absolute inset-0 transition-transform duration-500 hover:scale-105"
										style={{
											filter: 'grayscale(100%) contrast(1.1)',
										}}
									>
										{events.map((event, index) =>
											Math.abs(index - activeIndex) > 1 ? null : (
												<img
													key={event.id}
													src={event.image}
													alt={event === active ? event.title : ''}
													decoding="async"
													className={cn(
														'absolute inset-0 w-full h-full object-cover transition-opacity duration-300',
														event !== active && 'opacity-0',
													)}
												/>
											),
										)}
									</div>
									<div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />

									<div className="absolute bottom-0 left-0 right-0 p-4 md:p-8">
										<div className="flex items-center gap-2 mb-4 text-white/80">
											<Calendar size={18} />
											<span className="text-sm font-semibold">
												{eventDate(active)}
											</span>
										</div>

										<EventLinks event={active} past={activePast} />
									</div>
								</div>
							</div>
						</div>
					)}
				</div>
			</div>

			</div>
		</div>
	)
}
