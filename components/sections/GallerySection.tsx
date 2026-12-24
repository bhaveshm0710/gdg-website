/* eslint-disable @next/next/no-img-element */
'use client'

import {
	type CSSProperties,
	useCallback,
	useEffect,
	useRef,
	useState,
} from 'react'
import { createPortal } from 'react-dom'
import {
	Check,
	ChevronLeft,
	ChevronRight,
	GalleryHorizontalEnd,
	LayoutGrid,
	Maximize2,
	Share2,
	X,
} from 'lucide-react'
import { Signal } from '@/components/Signal'
import { type GalleryItem, galleryItems } from '@/data/gallery'
import { retryImage } from '@/lib/retryImage'
import { lockScroll, unlockScroll } from '@/lib/smoothScroll'
import { cn } from '@/lib/utils'

const COUNT = galleryItems.length
// Start at the second photo so the newest events sit side by side
const FIRST = Math.min(1, COUNT - 1)
// How many photos are visible on each side of the middle one
const SIDE_LAPTOP = 3
const SIDE_PHONE = 2

function wrappedOffset(index: number, active: number, count: number): number {
	let diff = index - active
	if (diff > count / 2) diff -= count
	if (diff < -count / 2) diff += count
	return diff
}

function itemCaption(item: GalleryItem): string {
	return item.description ? `${item.title} — ${item.description}` : item.title
}

export function GallerySection() {
	const [active, setActive] = useState(FIRST)
	const [view, setView] = useState<'carousel' | 'grid'>('carousel')
	const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
	const [copied, setCopied] = useState(false)
	const [isMoving, setIsMoving] = useState(false)
	const [isMobile, setIsMobile] = useState(false)

	const stageRef = useRef<HTMLDivElement>(null)
	const cardRefs = useRef<Map<number, HTMLButtonElement>>(new Map())
	const dragState = useRef<{
		pointerId: number | null
		startX: number
		deltaX: number
		dragging: boolean
		didDrag: boolean
	}>({
		pointerId: null,
		startX: 0,
		deltaX: 0,
		dragging: false,
		didDrag: false,
	})
	const rafRef = useRef<number | null>(null)
	const wheelLockRef = useRef(0)

	const goTo = useCallback((next: number) => {
		setActive(((next % COUNT) + COUNT) % COUNT)
	}, [])

	const move = useCallback(
		(by: number) => {
			setActive((now) => (((now + by) % COUNT) + COUNT) % COUNT)
		},
		[],
	)

	// Track mobile breakpoint for side card count
	useEffect(() => {
		const mq = window.matchMedia('(max-width: 639px)')
		const update = () => setIsMobile(mq.matches)
		update()
		mq.addEventListener('change', update)
		return () => mq.removeEventListener('change', update)
	}, [])

	// Preload active ± 1 neighbors gently
	useEffect(() => {
		const neighbors = [
			galleryItems[((active - 1) % COUNT + COUNT) % COUNT],
			galleryItems[(active + 1) % COUNT],
		]
		neighbors.forEach((item) => {
			const img = new Image()
			img.src = item.image
		})
	}, [active])

	// Lock body scroll and wire keyboard navigation while lightbox is open
	useEffect(() => {
		if (lightboxIndex === null) return
		lockScroll()
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				setLightboxIndex(null)
			} else if (e.key === 'ArrowLeft') {
				setLightboxIndex((now) =>
					now === null ? null : (now - 1 + COUNT) % COUNT,
				)
			} else if (e.key === 'ArrowRight') {
				setLightboxIndex((now) => (now === null ? null : (now + 1) % COUNT))
			}
		}
		window.addEventListener('keydown', onKeyDown)
		return () => {
			unlockScroll()
			window.removeEventListener('keydown', onKeyDown)
		}
	}, [lightboxIndex])

	// Apply live drag offset directly to card transforms via rAF without React re-renders
	const applyDragTransforms = useCallback((deltaX: number) => {
		const shift = Math.max(-140, Math.min(140, deltaX))
		cardRefs.current.forEach((el) => {
			const baseTransform = el.dataset.baseTransform
			if (!baseTransform) return
			el.style.transform = deltaX === 0
				? baseTransform
				: `${baseTransform} translateX(${shift * 0.65}px)`
		})
	}, [])

	const scheduleDragFrame = useCallback(
		(deltaX: number) => {
			if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
			rafRef.current = requestAnimationFrame(() => {
				rafRef.current = null
				applyDragTransforms(deltaX)
			})
		},
		[applyDragTransforms],
	)

	useEffect(() => {
		return () => {
			if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
		}
	}, [])

	const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
		if (e.button !== 0 && e.pointerType === 'mouse') return
		dragState.current = {
			pointerId: e.pointerId,
			startX: e.clientX,
			deltaX: 0,
			dragging: true,
			didDrag: false,
		}
		setIsMoving(true)
	}

	const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
		const state = dragState.current
		if (!state.dragging || state.pointerId !== e.pointerId) return
		const dx = e.clientX - state.startX
		state.deltaX = dx
		if (Math.abs(dx) > 6) {
			state.didDrag = true
		}
		scheduleDragFrame(dx)
	}

	const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
		const state = dragState.current
		if (!state.dragging || state.pointerId !== e.pointerId) return
		const dx = state.deltaX
		state.dragging = false
		state.pointerId = null
		if (rafRef.current !== null) {
			cancelAnimationFrame(rafRef.current)
			rafRef.current = null
		}
		applyDragTransforms(0)
		setIsMoving(false)

		if (Math.abs(dx) > 48) {
			move(dx < 0 ? 1 : -1)
		}
		// Reset didDrag after click event has had a chance to read it
		setTimeout(() => {
			dragState.current.didDrag = false
		}, 0)
	}

	const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
		// Only intercept horizontal trackpad swipes; never block vertical page scroll
		if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 18) {
			return
		}
		const now = performance.now()
		if (now - wheelLockRef.current < 260) return
		wheelLockRef.current = now
		move(e.deltaX > 0 ? 1 : -1)
	}

	const handleShare = async () => {
		const item = galleryItems[active]
		const url = `${window.location.origin}${window.location.pathname}#gallery`
		if (navigator.share) {
			try {
				await navigator.share({
					title: item.title,
					text: itemCaption(item),
					url,
				})
				return
			} catch {
				// Fall back to clipboard if share is cancelled or unsupported
			}
		}
		try {
			await navigator.clipboard.writeText(url)
			setCopied(true)
			setTimeout(() => setCopied(false), 1800)
		} catch {
			// Ignore clipboard failures in restricted contexts
		}
	}

	const maxSide = isMobile ? SIDE_PHONE : SIDE_LAPTOP
	const activeItem = galleryItems[active]

	return (
		<section
			id="gallery"
			aria-label="Gallery"
			tabIndex={0}
			className="relative select-none overflow-x-clip px-4 py-8 sm:py-10 lg:py-12 outline-none"
			onKeyDown={(e) => {
				if (view !== 'carousel' || lightboxIndex !== null) return
				if (e.key === 'ArrowLeft') move(-1)
				if (e.key === 'ArrowRight') move(1)
			}}
		>
			<Signal id="gallery" className="right-[12%] top-6 lg:right-[20%]" />

			<div>
				{/* Top Bar: View Toggle + Centered Heading */}
				<div className="relative mx-auto flex max-w-6xl flex-col items-center">
					<div className="mb-3 self-start sm:mb-0 sm:absolute sm:left-0 sm:top-1">
						<div
							role="group"
							aria-label="Gallery view"
							className="inline-flex items-center rounded-full border border-white/15 bg-black/80 p-1"
						>
							<button
								type="button"
								onClick={() => setView('carousel')}
								aria-pressed={view === 'carousel'}
								className={cn(
									'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors',
									view === 'carousel'
										? 'bg-white text-black'
										: 'text-white/70 hover:text-white',
								)}
							>
								<GalleryHorizontalEnd className="h-3.5 w-3.5" />
								Carousel
							</button>
							<button
								type="button"
								onClick={() => setView('grid')}
								aria-pressed={view === 'grid'}
								className={cn(
									'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors',
									view === 'grid'
										? 'bg-white text-black'
										: 'text-white/70 hover:text-white',
								)}
							>
								<LayoutGrid className="h-3.5 w-3.5" />
								Grid
							</button>
						</div>
					</div>

					<h2 className="text-center text-3xl font-bold text-white sm:text-4xl md:text-5xl">
						Gallery
					</h2>
					<p className="mt-1 text-center text-xs text-white/60 sm:text-sm">
						{COUNT} Photos
					</p>
				</div>

				{view === 'carousel' ? (
					<>
						{/* Fanned Coverflow Stage */}
						<div
							ref={stageRef}
							onPointerDown={handlePointerDown}
							onPointerMove={handlePointerMove}
							onPointerUp={finishDrag}
							onPointerCancel={finishDrag}
							onWheel={handleWheel}
							className="gallery-stage relative mt-3 cursor-grab touch-pan-y active:cursor-grabbing sm:mt-5"
							style={{ perspective: '1200px' }}
						>
							{galleryItems.map((item, index) => {
								const offset = wrappedOffset(index, active, COUNT)
								const abs = Math.abs(offset)
								const isCenter = offset === 0
								const visible = abs <= maxSide
								const sign = Math.sign(offset)
								// A photo that is not visible waits behind the middle one. From there it
								// comes out to its side, instead of flying across the whole screen.
								const steps = visible ? sign * Math.pow(abs, 0.88) : 0
								const scale = Math.max(0.56, 1 - abs * 0.085)
								const rotateY = -sign * Math.min(26, abs * 7)
								// Darker towards the sides. The card behind the photo is black and stays solid,
								// so photos that overlap do not shine through each other.
								const light = 1 - abs * 0.17
								const baseTransform = `translate(-50%, -50%) translateX(calc(var(--step) * ${steps.toFixed(3)})) scale(${scale}) rotateY(${rotateY}deg)`

								return (
									<button
										key={item.title}
										ref={(el) => {
											if (el) cardRefs.current.set(index, el)
											else cardRefs.current.delete(index)
										}}
										type="button"
										aria-label={
											isCenter
												? `Open ${item.title} fullscreen`
												: `View ${item.title}`
										}
										aria-hidden={!visible}
										tabIndex={visible ? 0 : -1}
										data-base-transform={baseTransform}
										onClick={() => {
											if (dragState.current.didDrag) return
											if (isCenter) setLightboxIndex(index)
											else goTo(index)
										}}
										className={cn(
											'group absolute left-1/2 top-1/2 w-(--card) aspect-[6/5] overflow-hidden rounded-2xl border bg-black transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none',
											isCenter
												? 'border-white/40 shadow-[0_0_40px_rgba(255,255,255,0.14)]'
												: 'border-white/15',
											isMoving && 'will-change-transform',
											!visible && 'pointer-events-none',
										)}
										style={
											{
												aspectRatio: '6 / 5',
												zIndex: 20 - abs,
												opacity: visible ? 1 : 0,
												transform: baseTransform,
											} as CSSProperties
										}
									>
										<img
											src={item.image}
											alt={item.title}
											loading={index === FIRST ? 'eager' : 'lazy'}
											decoding="async"
											draggable={false}
											onError={retryImage}
											className="block h-full w-full object-cover transition-opacity duration-500"
											style={{ opacity: light }}
										/>
									</button>
								)
							})}
						</div>

						{/* Fixed-height 2-line Caption */}
						<div className="mx-auto mt-3 flex h-12 max-w-xl items-center justify-center px-2 text-center sm:mt-4">
							<p
								aria-live="polite"
								className="line-clamp-2 text-sm text-white/80 sm:text-base"
							>
								{itemCaption(activeItem)}
							</p>
						</div>

						{/* 4 Circular Control Buttons */}
						<div className="mt-3 flex items-center justify-center gap-3">
							<button
								type="button"
								aria-label="Previous photo"
								onClick={() => move(-1)}
								className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:border-white/40 hover:bg-white/20"
							>
								<ChevronLeft className="h-4 w-4" />
							</button>
							<button
								type="button"
								aria-label="Open fullscreen"
								onClick={() => setLightboxIndex(active)}
								className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:border-white/40 hover:bg-white/20"
							>
								<Maximize2 className="h-4 w-4" />
							</button>
							<button
								type="button"
								aria-label={copied ? 'Link copied' : 'Share gallery'}
								onClick={handleShare}
								className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:border-white/40 hover:bg-white/20"
							>
								{copied ? (
									<Check className="h-4 w-4" />
								) : (
									<Share2 className="h-4 w-4" />
								)}
							</button>
							<button
								type="button"
								aria-label="Next photo"
								onClick={() => move(1)}
								className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:border-white/40 hover:bg-white/20"
							>
								<ChevronRight className="h-4 w-4" />
							</button>
						</div>
					</>
				) : (
					/* Uniform 6:5 Grid View */
					<div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 sm:px-[2vw] lg:grid-cols-5 lg:gap-6">
						{galleryItems.map((item, index) => (
							<button
								key={item.title}
								type="button"
								onClick={() => {
									setActive(index)
									setLightboxIndex(index)
								}}
								className="group relative aspect-[6/5] overflow-hidden rounded-2xl border border-white/15 bg-black text-left transition-colors hover:border-white/40"
								style={{ aspectRatio: '6 / 5' }}
							>
								<img
									src={item.image}
									alt={item.title}
									loading="lazy"
									decoding="async"
									onError={retryImage}
									className="block h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
								/>
								<div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3">
									<p className="line-clamp-1 text-xs font-semibold text-white sm:text-sm">
										{item.title}
									</p>
								</div>
							</button>
						))}
					</div>
				)}
			</div>

			{/* Fullscreen Lightbox Portaled to document.body above fixed site icons */}
			{lightboxIndex !== null &&
				typeof document !== 'undefined' &&
				createPortal(
					<div
						role="dialog"
						aria-modal="true"
						aria-label={galleryItems[lightboxIndex].title}
						onClick={() => setLightboxIndex(null)}
						className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/95 p-4 sm:p-8"
					>
						<button
							type="button"
							aria-label="Close fullscreen"
							onClick={() => setLightboxIndex(null)}
							className="fixed right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:border-white/50 hover:bg-white/20 sm:right-6 sm:top-6"
						>
							<X className="h-5 w-5" />
						</button>

						<div
							onClick={(e) => e.stopPropagation()}
							className="relative flex max-h-[80vh] w-full max-w-5xl items-center justify-center"
						>
							<button
								type="button"
								aria-label="Previous photo"
								onClick={() =>
									setLightboxIndex((now) =>
										now === null ? null : (now - 1 + COUNT) % COUNT,
									)
								}
								className="mr-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:border-white/40 hover:bg-white/20 sm:mr-4 sm:h-11 sm:w-11"
							>
								<ChevronLeft className="h-5 w-5" />
							</button>

							<img
								src={galleryItems[lightboxIndex].image}
								alt={galleryItems[lightboxIndex].title}
								decoding="async"
								onError={retryImage}
								className="max-h-[75vh] w-auto max-w-full rounded-2xl border border-white/20 bg-black object-contain shadow-[0_0_40px_rgba(255,255,255,0.14)]"
							/>

							<button
								type="button"
								aria-label="Next photo"
								onClick={() =>
									setLightboxIndex((now) =>
										now === null ? null : (now + 1) % COUNT,
									)
								}
								className="ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:border-white/40 hover:bg-white/20 sm:ml-4 sm:h-11 sm:w-11"
							>
								<ChevronRight className="h-5 w-5" />
							</button>
						</div>

						<p
							onClick={(e) => e.stopPropagation()}
							className="mt-4 max-w-2xl text-center text-sm text-white/80 sm:text-base"
						>
							{itemCaption(galleryItems[lightboxIndex])}
						</p>
					</div>,
					document.body,
				)}
		</section>
	)
}
