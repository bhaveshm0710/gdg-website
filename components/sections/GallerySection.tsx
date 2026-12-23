/* eslint-disable @next/next/no-img-element */
'use client'

import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Signal } from '@/components/Signal'
import { galleryItems } from '@/data/gallery'
import { retryImage } from '@/lib/retryImage'
import { cn } from '@/lib/utils'

const COUNT = galleryItems.length

// Start at the second photo, so the three newest events are next to each other
const FIRST = 1

// Where a photo floats: in the middle, next to it, behind that, and out of sight
const PLACES = [
	{ step: 0, scale: 1, dark: 0 },
	{ step: 1, scale: 0.76, dark: 0.45 },
	{ step: 1.7, scale: 0.56, dark: 0.72 },
	{ step: 2.1, scale: 0.4, dark: 1 },
]

/** Steps from the middle, the short way round: after the last photo comes the first. */
function stepsAway(index: number, active: number) {
	const half = Math.floor(COUNT / 2)
	return ((index - active + half + COUNT) % COUNT) - half
}

const arrow =
	'p-3 rounded-full border border-white/30 bg-white/10 text-white transition-all hover:bg-white/20 hover:border-white/50 active:scale-95'

export function GallerySection() {
	const [active, setActive] = useState(FIRST)
	const rowRef = useRef<HTMLDivElement>(null)
	const dragStart = useRef<number | null>(null)
	const dragged = useRef(false)

	const move = (by: number) => setActive((now) => (now + by + COUNT) % COUNT)

	// The row follows the finger or the mouse, and lets go when the drag is over
	const onDrag = (x: number) => {
		if (dragStart.current === null || !rowRef.current) return
		const distance = x - dragStart.current
		if (Math.abs(distance) > 6) dragged.current = true
		rowRef.current.style.transition = 'none'
		rowRef.current.style.transform = `translateX(${distance * 0.6}px)`
	}
	const onDrop = (x?: number) => {
		if (dragStart.current === null || !rowRef.current) return
		const distance = x === undefined ? 0 : x - dragStart.current
		dragStart.current = null
		rowRef.current.style.transition = ''
		rowRef.current.style.transform = ''
		if (Math.abs(distance) > 40) move(distance < 0 ? 1 : -1)
	}

	return (
		<section
			id="gallery"
			aria-label="Gallery"
			className="gallery relative overflow-x-clip px-4 py-24"
			onKeyDown={(e) => {
				if (e.key === 'ArrowLeft') move(-1)
				if (e.key === 'ArrowRight') move(1)
			}}
		>
			<Signal id="gallery" className="right-[12%] top-10 lg:right-[20%]" />
			<h2 className="text-4xl md:text-6xl font-bold text-center text-white">
				Gallery
			</h2>

			<div
				className="relative mt-8 h-(--photo-h) cursor-grab touch-pan-y select-none active:cursor-grabbing lg:mt-10"
				onPointerDown={(e) => {
					if (e.button !== 0) return
					dragStart.current = e.clientX
					dragged.current = false
				}}
				onPointerMove={(e) => onDrag(e.clientX)}
				onPointerUp={(e) => onDrop(e.clientX)}
				onPointerLeave={(e) => onDrop(e.clientX)}
				onPointerCancel={() => onDrop()}
			>
				<div
					ref={rowRef}
					className="absolute inset-0 transition-transform duration-300 ease-out"
				>
					{galleryItems.map((item, index) => {
						const away = stepsAway(index, active)
						const place = PLACES[Math.min(Math.abs(away), PLACES.length - 1)]
						const ratio = item.ratio ?? 1.5
						return (
							<div
								key={item.title}
								aria-hidden={away !== 0}
								onClick={() => {
									if (!dragged.current) setActive(index)
								}}
								className={cn(
									'absolute left-1/2 top-1/2 overflow-hidden rounded-2xl border will-change-transform transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none',
									away === 0
										? 'border-white/40 shadow-[0_0_40px_rgba(255,255,255,0.2)]'
										: 'border-white/15',
									Math.abs(away) > 2 && 'pointer-events-none opacity-0',
								)}
								style={{
									width: `min(var(--photo-w), calc(var(--photo-h) * ${ratio}))`,
									aspectRatio: ratio,
									zIndex: 10 - Math.abs(away),
									transform: `translate(calc(-50% + var(--photo-step) * ${Math.sign(away) * place.step}), -50%) scale(${place.scale})`,
								}}
							>
								<img
									src={item.image}
									alt={item.title}
									loading="lazy"
									decoding="async"
									draggable={false}
									onError={retryImage}
									className="h-full w-full object-cover"
								/>
								<div
									className="absolute inset-0 bg-black will-change-[opacity] transition-opacity duration-500"
									style={{ opacity: place.dark }}
								/>
							</div>
						)
					})}
				</div>
			</div>

			<div className="mx-auto mt-6 flex max-w-2xl items-center gap-4">
				<button
					type="button"
					aria-label="Previous photo"
					className={arrow}
					onClick={() => move(-1)}
				>
					<ChevronLeft size={24} />
				</button>
				<div aria-live="polite" className="min-h-[5.25rem] flex-1 content-center text-center sm:min-h-16">
					<h3 className="text-xl font-bold text-white sm:text-2xl">
						{galleryItems[active].title}
					</h3>
					<p className="mt-1 text-sm text-white/70">
						{galleryItems[active].description}
					</p>
				</div>
				<button
					type="button"
					aria-label="Next photo"
					className={arrow}
					onClick={() => move(1)}
				>
					<ChevronRight size={24} />
				</button>
			</div>

			{/* All photos in one row: jump to any of them, or back to the first */}
			<div className="mt-5 flex justify-center gap-1.5 lg:gap-2">
				{galleryItems.map((item, index) => (
					<button
						key={item.title}
						type="button"
						aria-label={item.title}
						aria-current={index === active}
						onClick={() => setActive(index)}
						className={cn(
							'h-9 w-[min(1.9rem,8vw)] overflow-hidden rounded-md border transition-opacity duration-300 lg:h-11 lg:w-16',
							index === active
								? 'border-white'
								: 'border-white/10 opacity-50 hover:opacity-100',
						)}
					>
						<img
							src={item.image}
							alt=""
							loading="lazy"
							decoding="async"
							onError={retryImage}
							className="h-full w-full object-cover"
						/>
					</button>
				))}
			</div>
		</section>
	)
}
