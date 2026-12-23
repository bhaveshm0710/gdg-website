/* eslint-disable @next/next/no-img-element */
'use client'

import { type CSSProperties, useState } from 'react'
import { RoundArrow } from '@/components/RoundArrow'
import { Signal } from '@/components/Signal'
import { galleryItems } from '@/data/gallery'
import { retryImage } from '@/lib/retryImage'
import { stepsAway, useSwipe } from '@/lib/useSwipe'
import { cn } from '@/lib/utils'

const COUNT = galleryItems.length

// Start at the second photo, so the three newest events are next to each other
const FIRST = 1

// Where a photo floats: in the middle, next to it, behind that, and out of sight.
// Behind every photo is a black plate, so a see-through photo looks dark.
const PLACES = [
	{ step: 0, scale: 1, light: 1 },
	{ step: 1, scale: 0.76, light: 0.55 },
	{ step: 1.7, scale: 0.56, light: 0.28 },
	{ step: 2.1, scale: 0.4, light: 0 },
]

export function GallerySection() {
	const [active, setActive] = useState(FIRST)
	const move = (by: number) => setActive((now) => (now + by + COUNT) % COUNT)
	const { rowRef, dragged, area } = useSwipe(move)

	return (
		<section
			id="gallery"
			aria-label="Gallery"
			className="gallery relative select-none overflow-x-clip px-4 py-24"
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
				className="relative mt-8 h-(--photo-h) cursor-grab touch-pan-y active:cursor-grabbing lg:mt-10"
				{...area}
			>
				<div
					ref={rowRef}
					className="absolute inset-0 transition-transform duration-300 ease-out"
				>
					{galleryItems.map((item, index) => {
						const away = stepsAway(index, active, COUNT)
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
									'gallery-photo absolute left-1/2 top-1/2 border bg-black will-change-transform transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none',
									away === 0
										? 'border-white/40 shadow-[0_0_40px_rgba(255,255,255,0.2)]'
										: 'border-white/15',
									Math.abs(away) > 2 && 'pointer-events-none opacity-0',
								)}
								style={
									{
										'--ratio': ratio,
										zIndex: 10 - Math.abs(away),
										transform: `translate(calc(-50% + var(--photo-step) * ${Math.sign(away) * place.step}), -50%) scale(${place.scale})`,
									} as CSSProperties
								}
							>
								<img
									src={item.image}
									alt={item.title}
									loading="lazy"
									decoding="async"
									draggable={false}
									onError={retryImage}
									className="h-full w-full will-change-[opacity] transition-opacity duration-500"
									style={{ opacity: place.light }}
								/>
							</div>
						)
					})}
				</div>
			</div>

			<div className="mx-auto mt-6 flex max-w-2xl items-center gap-4">
				<RoundArrow back label="Previous photo" onClick={() => move(-1)} />
				<div aria-live="polite" className="min-h-[5.25rem] flex-1 content-center text-center sm:min-h-16">
					<h3 className="text-xl font-bold text-white sm:text-2xl">
						{galleryItems[active].title}
					</h3>
					<p className="mt-1 text-sm text-white/70">
						{galleryItems[active].description}
					</p>
				</div>
				<RoundArrow label="Next photo" onClick={() => move(1)} />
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
							'h-9 w-[min(1.9rem,8vw)] border transition-opacity duration-300 lg:h-11 lg:w-16',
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
