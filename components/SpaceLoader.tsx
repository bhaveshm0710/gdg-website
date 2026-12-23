/* eslint-disable @next/next/no-img-element */
'use client'
import Image from 'next/image'
import React, { useState } from 'react'
import { CockpitButtons } from '@/components/CockpitButtons'
import { LoopVideo } from '@/components/LoopVideo'
import { WarmUp } from '@/components/WarmUp'
import { launchesIn, nextEvent } from '@/lib/events'

// Reusable SpaceLoader Component
interface SpaceLoaderProps {
	onComplete?: () => void
	duration?: number
}

// The warp video lasts 4.5 s. If a slow connection has not finished it by then,
// the site opens anyway instead of leaving people stuck on a black screen.
const WARP_TIMEOUT_MS = 7500

// Two taps count as a double tap when they are this close in time and place
const DOUBLE_TAP_MS = 450
const DOUBLE_TAP_PX = 60

// Phones get the stars as an animated picture: it is much smaller than the video, and it also
// moves on an iPhone in Low Power Mode. Laptops start with the still picture.
const SpaceBackground = ({ laptop }: { laptop: boolean }) =>
	laptop ? (
		<LoopVideo
			src="/media/space-stars.mp4"
			still="/media/space-poster.jpg"
			moving="/media/space-loop.webp"
			style={{ imageRendering: 'pixelated' }}
		/>
	) : (
		<picture>
			<source media="(max-width: 768px)" srcSet="/media/space-loop.webp" />
			<img
				src="/media/space-poster.jpg"
				alt=""
				className="absolute inset-0 h-full w-full object-cover"
				style={{ imageRendering: 'pixelated' }}
			/>
		</picture>
	)

const SpaceLoader = ({ onComplete, duration = 3000 }: SpaceLoaderProps) => {
	const [showVideo, setShowVideo] = useState(false)
	const [videoPlaying, setVideoPlaying] = useState(false)
	// How long the fade to the site takes, 0 while the intro is still on
	const [fadeMs, setFadeMs] = useState(0)
	const [reply, setReply] = useState('AWAITING CONFIRMATION...')
	// null until the browser has measured the screen
	const [isMobile, setIsMobile] = useState<boolean | null>(null)
	// The page is prerendered, so the date-based line waits for the browser's clock
	const mission = isMobile === null ? undefined : nextEvent()
	const progressRef = React.useRef<HTMLDivElement | null>(null)
	const warpRef = React.useRef<HTMLVideoElement | null>(null)
	const startRef = React.useRef<HTMLButtonElement | null>(null)
	const finishedRef = React.useRef(false)
	const lastTapRef = React.useRef({ time: -Infinity, x: 0, y: 0 })
	const onCompleteRef = React.useRef(onComplete)

	React.useEffect(() => {
		onCompleteRef.current = onComplete
	})

	// Every way out of the intro ends here, so the site opens only once
	const finish = React.useCallback((ms: number) => {
		if (finishedRef.current) return
		finishedRef.current = true
		setFadeMs(ms)
		setTimeout(() => onCompleteRef.current?.(), ms)
	}, [])
	const handleVideoEnd = React.useCallback(() => finish(1000), [finish])
	const skip = React.useCallback(() => {
		warpRef.current?.pause()
		finish(350)
	}, [finish])

	// When the intro closes, the warp video stops loading too. Otherwise people who skip it would
	// still download all of it, and the photos of the site would have to wait.
	const attachWarp = React.useCallback((video: HTMLVideoElement) => {
		warpRef.current = video
		video.src = '/media/warp.mp4'
		return () => {
			warpRef.current = null
			video.removeAttribute('src')
			video.load()
		}
	}, [])

	const handleMissionStart = () => {
		setShowVideo(true)
		// The video has been loading since the briefing appeared
		warpRef.current?.play().catch(handleVideoEnd)
	}

	// Our own double tap: iPhones do not always report a double click
	const handleTap = (e: React.PointerEvent) => {
		if ((e.target as Element).closest('button, a')) return
		const last = lastTapRef.current
		lastTapRef.current = { time: e.timeStamp, x: e.clientX, y: e.clientY }
		if (
			e.timeStamp - last.time < DOUBLE_TAP_MS &&
			Math.hypot(e.clientX - last.x, e.clientY - last.y) < DOUBLE_TAP_PX
		)
			skip()
	}

	// Laptop keys: Enter starts the warp, Esc goes straight to the site
	React.useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') return skip()
			if (e.key !== 'Enter' || isMobile || showVideo) return
			// a button that is selected answers to Enter by itself
			if (e.target instanceof Element && e.target.closest('button, a')) return
			startRef.current?.click()
		}
		window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	}, [skip, isMobile, showVideo])

	React.useEffect(() => {
		if (!showVideo) return
		const timeout = setTimeout(handleVideoEnd, WARP_TIMEOUT_MS)
		return () => clearTimeout(timeout)
	}, [showVideo, handleVideoEnd])

	// detect mobile screens
	React.useLayoutEffect(() => {
		const check = () => setIsMobile(window.innerWidth <= 768)
		check()
		window.addEventListener('resize', check)
		return () => window.removeEventListener('resize', check)
	}, [])

	// Mobile progress bar behavior
	React.useEffect(() => {
		if (!isMobile) return

		// animate progress bar
		if (progressRef.current) {
			progressRef.current.style.width = '0%'
			// ensure transition applies
			progressRef.current.style.transition = `width ${duration}ms linear`
			requestAnimationFrame(() => {
				if (progressRef.current)
					progressRef.current.style.width = '100%'
			})
		}

		const t = setTimeout(() => finish(300), duration)

		return () => clearTimeout(t)
	}, [isMobile, duration, finish])

	return (
		<div
			className="intro fixed inset-0 touch-manipulation select-none overflow-hidden bg-black"
			onPointerUp={handleTap}
		>
			<link
				rel="preload"
				as="image"
				href="/media/spaceship.webp"
				media="(min-width: 769px)"
			/>
			{/* Gets the effects of the home page ready. It waits while the warp video plays, and does
			    what is left while the screen fades to black. */}
			<WarmUp paused={showVideo && !fadeMs} />
			<div
				className={`absolute inset-0 transition-opacity ${
					fadeMs ? 'opacity-0' : 'opacity-100'
				}`}
				style={{ transitionDuration: `${fadeMs * 0.7}ms` }}
			>
				{/* Space background - shows until the warp video plays */}
				{!videoPlaying && (
					<div className="absolute inset-0 z-0">
						<SpaceBackground laptop={isMobile === false} />
					</div>
				)}

				{/* Mobile: simple progress bar with starry background */}
				{isMobile ? (
					<div className="absolute inset-0 z-0 flex items-center justify-center">
						<div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
							<div className="mobile-loader w-11/12 max-w-sm mx-auto text-center">
								<div className="star-row mb-1">
									<Image
										src="/ship.png"
										alt="Loading star"
										width={500}
										height={500}
										className="w-50 h-70 mx-auto rotate-90"
									/>
								</div>

								<div className="progress-track w-full h-3 bg-white/10 rounded-full overflow-hidden">
									<div
										ref={progressRef}
										className="progress-fill h-full bg-gradient-to-r from-yellow-300 to-yellow-500 w-0"
									/>
								</div>

								<div className="mt-3 text-xs text-white/70">
									Loading…
								</div>
								{mission && (
									<div className="font-cockpit mt-8 text-[9px] leading-loose text-[#a9c7a9]">
										NEXT MISSION: {mission.title}
										<br />
										LAUNCHES {launchesIn(mission)}
									</div>
								)}
								<button
									type="button"
									onClick={skip}
									className="font-cockpit pointer-events-auto mt-6 min-h-11 px-4 text-[10px] text-white"
								>
									DOUBLE TAP TO SKIP
								</button>
							</div>
						</div>

						<div className="absolute inset-0 z-15 pointer-events-none mobile-stars" />
					</div>
				) : (
					// Desktop / tablet: keep existing complex loader
					<>
						{/* Warp video - loads during the briefing, plays on LET'S GO */}
						{isMobile === false && (
							<div
								className={`absolute inset-0 z-0 ${
									videoPlaying ? '' : 'opacity-0'
								}`}
							>
								<video
									ref={attachWarp}
									preload="auto"
									playsInline
									onPlaying={() => setVideoPlaying(true)}
									onEnded={handleVideoEnd}
									onError={() => showVideo && handleVideoEnd()}
									className="w-full h-full object-cover"
									style={{ imageRendering: 'pixelated' }}
								/>
							</div>
						)}

						{/* Cockpit PNG Overlay - Always visible */}
						<div className="absolute inset-0 z-10 pointer-events-none hidden min-[769px]:block">
							<Image
								fill
								src="/media/spaceship.webp"
								alt="Cockpit"
								className="w-full h-full object-cover scale-105"
								style={{ imageRendering: 'pixelated' }}
							/>
						</div>

						{/* CRT Scanline Effect */}
						<div className="absolute inset-0 z-15 pointer-events-none scanlines"></div>

						{/* The words on the monitor. They are measured in parts of the cockpit picture,
						    so they fit on the monitor in every window. */}
						<div className="cockpit-controls pointer-events-none absolute left-1/2 top-1/2 z-20 hidden min-[769px]:block">
							<div className="cockpit-words terminal-text absolute left-[33.5%] top-[42.5%] text-[#a9c7a9]">
								{showVideo ? (
									<>
										<p>&gt; MISSION INITIATED...</p>
										<p>&gt; ENTERING WARP DRIVE</p>
										<p>&gt; APPROACHING EVENT HORIZON...</p>
										<p className="animate-pulse">&gt; SYSTEMS NOMINAL</p>
									</>
								) : (
									<>
										<p>&gt; INITIALIZING MISSION PROTOCOL...</p>
										<p>&gt; COORDINATES LOCKED</p>
										<p>&gt; DESTINATION: EVENT HORIZON</p>
										<div className="my-[1.6em] border-l-2 border-[#a9c7a9] pl-[1.5em]">
											<p>MISSION BRIEFING:</p>
											<p>You are about to embark on a journey to the most</p>
											<p>mysterious phenomenon in the known universe - a</p>
											<p>supermassive black hole. Beyond the event horizon,</p>
											<p>the laws of physics as we know them cease to exist.</p>
											<p>Time dilates. Space warps. Reality bends.</p>
											<p>There is no return from this voyage.</p>
										</div>
										{mission && (
											<p>
												&gt; NEXT MISSION: {mission.title.toUpperCase()},{' '}
												LAUNCHES {launchesIn(mission)}
											</p>
										)}
										<p>
											&gt; <span aria-live="polite">{reply}</span>
										</p>
									</>
								)}
							</div>
						</div>

						{/* The start button: on the windshield, between the top of the window and the
						    monitor, so it is on screen in every window */}
						{!showVideo && (
							<div className="cockpit-window pointer-events-none absolute inset-x-0 top-0 z-[22] hidden flex-col items-center justify-center gap-[1.4vh] min-[769px]:flex">
								<div className="flex items-center gap-4">
									<button
										ref={startRef}
										type="button"
										onClick={handleMissionStart}
										className="start-button terminal-text pointer-events-auto cursor-pointer border-[3px] border-[#a9c7a9] bg-[#0b170d]/85 px-[2em] py-[1.1em] text-[#d5ecd0] hover:bg-[#a9c7a9] hover:text-black hover:[text-shadow:none] focus-visible:bg-[#a9c7a9] focus-visible:text-black"
									>
										LET&apos;S GO
									</button>
									{mission?.registrationLink && (
										<a
											href={mission.registrationLink}
											target="_blank"
											rel="noopener noreferrer"
											className="start-button terminal-text pointer-events-auto border-[3px] border-[#a9c7a9] bg-[#0b170d]/85 px-[1.4em] py-[1.1em] text-[#a9c7a9] hover:bg-[#a9c7a9] hover:text-black"
										>
											REGISTER
										</a>
									)}
								</div>
								<p className="terminal-text text-[9px] text-[#a9c7a9]">OR PRESS ENTER</p>
							</div>
						)}

						{/* Stays during the warp, so that can be skipped too */}
						<button
							type="button"
							onClick={skip}
							className="terminal-text absolute right-[9vw] top-4 z-[23] hidden min-h-11 cursor-pointer border-2 border-[#a9c7a9]/60 bg-[#0b170d]/85 px-4 text-[9px] text-[#a9c7a9] hover:border-[#a9c7a9] hover:bg-[#a9c7a9] hover:text-black min-[769px]:block"
						>
							SKIP [ESC]
						</button>

						{isMobile === false && !showVideo && (
							<CockpitButtons onSay={setReply} />
						)}
					</>
				)}
			</div>

			<style jsx>{`
				.terminal-text {
					font-family: var(--font-press-start), monospace;
					text-shadow: 0 0 10px rgba(169, 199, 169, 0.8);
					line-height: 1.8;
				}

				.scanlines {
					background: linear-gradient(
						to bottom,
						transparent 50%,
						rgba(0, 0, 0, 0.3) 50%
					);
					background-size: 100% 4px;
					animation: scanline 8s linear infinite;
				}

				/* Mobile loader visuals */
				.mobile-stars {
					background-image:
						radial-gradient(
							rgba(255, 255, 255, 0.18) 1px,
							transparent 1px
						),
						radial-gradient(
							rgba(255, 255, 255, 0.12) 1px,
							transparent 1px
						);
					background-position:
						0 0,
						40px 60px;
					background-size:
						80px 80px,
						120px 120px;
					opacity: 0.8;
					mix-blend-mode: screen;
				}

				.mobile-loader .star-icon {
					filter: drop-shadow(0 0 6px rgba(255, 223, 0, 0.7));
				}

				.progress-track {
					backdrop-filter: blur(4px);
					box-shadow: inset 0 0 12px rgba(0, 0, 0, 0.6);
				}

				@keyframes scanline {
					0% {
						background-position: 0 0;
					}
					100% {
						background-position: 0 100%;
					}
				}

				@media (min-width: 769px) {
					.mobile-loader {
						display: none;
					}
				}
			`}</style>
		</div>
	)
}

export default SpaceLoader
