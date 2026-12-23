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
	const [fadeOut, setFadeOut] = useState(false)
	const [reply, setReply] = useState('AWAITING CONFIRMATION...')
	// null until the browser has measured the screen
	const [isMobile, setIsMobile] = useState<boolean | null>(null)
	// The page is prerendered, so the date-based line waits for the browser's clock
	const mission = isMobile === null ? undefined : nextEvent()
	const progressRef = React.useRef<HTMLDivElement | null>(null)
	const warpRef = React.useRef<HTMLVideoElement | null>(null)
	const finishedRef = React.useRef(false)
	const onCompleteRef = React.useRef(onComplete)

	React.useEffect(() => {
		onCompleteRef.current = onComplete
	})

	const handleVideoEnd = React.useCallback(() => {
		if (finishedRef.current) return
		finishedRef.current = true
		setFadeOut(true)
		setTimeout(() => onCompleteRef.current?.(), 1000) // Wait for fade out animation
	}, [])

	const handleMissionStart = () => {
		setShowVideo(true)
		// The video has been loading since the briefing appeared
		warpRef.current?.play().catch(handleVideoEnd)
	}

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

		const t = setTimeout(() => {
			setFadeOut(true)
			setTimeout(() => onCompleteRef.current?.(), 300)
		}, duration)

		return () => clearTimeout(t)
	}, [isMobile, duration])

	return (
		<div className="intro fixed inset-0 overflow-hidden bg-black">
			<link
				rel="preload"
				as="image"
				href="/media/spaceship.webp"
				media="(min-width: 769px)"
			/>
			{/* Gets the effects of the home page ready. It waits while the warp video plays, and does
			    what is left while the screen fades to black. */}
			<WarmUp paused={showVideo && !fadeOut} />
			<div
				className={`absolute inset-0 transition-opacity duration-700 ${
					fadeOut ? 'opacity-0' : 'opacity-100'
				}`}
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
									ref={warpRef}
									src="/media/warp.mp4"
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

						{/* Content Layer */}
						<div className="absolute inset-0 z-20 hidden min-[769px]:flex items-center justify-center">
							<div className="relative w-[800px] h-[450px] flex items-center justify-center translate-y-35">
								{!showVideo ? (
									/* Mission Briefing Terminal */
									<div className="w-full h-full flex flex-col items-start justify-center px-40 space-y-4">
										<div className="terminal-text text-[#a9c7a9] text-[8px] leading-relaxed">
											<div className="mb-4">
												<span className="text-[#a9c7a9]">
													{'>'}
												</span>{' '}
												INITIALIZING MISSION PROTOCOL...
											</div>
											<div className="mb-4">
												<span className="text-[#a9c7a9]">
													{'>'}
												</span>{' '}
												COORDINATES LOCKED
											</div>
											<div className="mb-8">
												<span className="text-[#a9c7a9]">
													{'>'}
												</span>{' '}
												DESTINATION: EVENT HORIZON
											</div>

											<div className="mb-6 pl-4 border-l-2 border-[#a9c7a9] text-[8px]">
												<p className="mb-3">
													MISSION BRIEFING:
												</p>
												<p className="mb-3">
													You are about to embark on a
													journey to the most
												</p>
												<p className="mb-3">
													mysterious phenomenon in the
													known universe - a
												</p>
												<p className="mb-3">
													supermassive black hole.
													Beyond the event horizon,
												</p>
												<p className="mb-3">
													the laws of physics as we
													know them cease to exist.
												</p>
												<p className="mb-3">
													Time dilates. Space warps.
													Reality bends.
												</p>
												<p>
													There is no return from this
													voyage.
												</p>
											</div>

											{mission && (
												<div className="mb-3 text-[8px]">
													<span className="text-[#a9c7a9]">
														{'>'}
													</span>{' '}
													NEXT MISSION:{' '}
													{mission.title.toUpperCase()},
													LAUNCHES {launchesIn(mission)}
												</div>
											)}

											<div className="mb-3 text-[8px]">
												<span className="text-[#a9c7a9]">
													{'>'}
												</span>{' '}
												<span aria-live="polite">{reply}</span>
											</div>
										</div>

										{/* Game-style Option */}
										<div className="w-full flex items-center space-x-3 pl-4">
											<span className="terminal-text text-[#a9c7a9] text-sm">
												{'>'}
											</span>
											<button
												onClick={handleMissionStart}
												className="terminal-text text-[#a9c7a9] text-[8px] bg-transparent border-2 border-[#a9c7a9] px-6 py-2 hover:bg-[#a9c7a9] hover:text-black transition-all duration-200 cursor-pointer uppercase tracking-wider"
											>
												[ LET&apos;S GO ]
											</button>
											{mission?.registrationLink && (
												<a
													href={mission.registrationLink}
													target="_blank"
													rel="noopener noreferrer"
													className="terminal-text text-[#a9c7a9] text-[8px] bg-transparent border-2 border-[#a9c7a9] px-6 py-2 hover:bg-[#a9c7a9] hover:text-black transition-all duration-200 cursor-pointer uppercase tracking-wider"
												>
													[ REGISTER ]
												</a>
											)}
										</div>
									</div>
								) : (
									/* Status Text During Video */
									<div className="w-full h-full flex flex-col items-start justify-center px-40">
										<div className="terminal-text text-[#a9c7a9] text-[8px] leading-relaxed">
											<div className="mb-4">
												<span className="text-[#a9c7a9]">
													{'>'}
												</span>{' '}
												MISSION INITIATED...
											</div>
											<div className="mb-4">
												<span className="text-[#a9c7a9]">
													{'>'}
												</span>{' '}
												ENTERING WARP DRIVE
											</div>
											<div className="mb-4">
												<span className="text-[#a9c7a9]">
													{'>'}
												</span>{' '}
												APPROACHING EVENT HORIZON...
											</div>
											<div className="mb-4 animate-pulse">
												<span className="text-[#a9c7a9]">
													{'>'}
												</span>{' '}
												SYSTEMS NOMINAL
											</div>
										</div>
									</div>
								)}
							</div>
						</div>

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
