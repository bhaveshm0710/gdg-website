'use client'

import { Signal } from '@/components/Signal'
import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { galleryItems } from '@/data/gallery'

// One photo and the space next to it, and how far the row moves from the first to the last
const CARD = 'min(480px, 84vw)'
const TRAVEL = `${galleryItems.length - 1} * (${CARD} + 2rem)`

const twoDigits = (n: number) => String(n).padStart(2, '0')

export function GallerySection() {
	const sectionRef = useRef<HTMLElement>(null)
	const trackRef = useRef<HTMLDivElement>(null)
	const counterRef = useRef<HTMLSpanElement>(null)

	useEffect(() => {
		const section = sectionRef.current
		const track = trackRef.current
		if (!section || !track) return

		gsap.registerPlugin(ScrollTrigger)

		// The section is as much taller than the window as the row of photos is wider, and the
		// gallery sticks to the window while it passes (position: sticky, see below).
		const distance = () => track.scrollWidth - document.documentElement.clientWidth

		const ctx = gsap.context(() => {
			gsap.to(track, {
				x: () => -distance(),
				ease: 'none',
				scrollTrigger: {
					trigger: section,
					start: 'top top',
					end: 'bottom bottom',
					scrub: 1,
					invalidateOnRefresh: true,
					onUpdate: ({ progress }) => {
						const index = Math.round(
							progress * (galleryItems.length - 1),
						)
						const text = twoDigits(index + 1)
						const counter = counterRef.current
						if (counter && counter.textContent !== text)
							counter.textContent = text
					},
				},
			})
		}, section)

		return () => ctx.revert()
	}, [])

	return (
		<section
			id="gallery"
			ref={sectionRef}
			className="relative"
			style={{ height: `calc(100vh + ${TRAVEL})` }}
		>
			<div className="sticky top-0 h-screen overflow-hidden">
			<Signal id="gallery" className="right-[14%] top-7 lg:right-[20%]" />
			{/* Section Header */}
			<div className="absolute top-0 left-0 right-0 z-10 pt-8 pb-4 pointer-events-none">
				<div className="container mx-auto px-4">
					<h2 className="text-4xl md:text-6xl font-bold text-center text-white">
						Gallery
					</h2>
				</div>
			</div>

			{/* Horizontal Track Container */}
			<div className="h-full flex items-center pt-24">
				<div
					ref={trackRef}
					className="flex gap-8 will-change-transform"
					style={{ paddingInline: `calc(50vw - ${CARD} / 2)` }}
				>
					{galleryItems.map((item, index) => (
						<div
							key={index}
							className="gallery-slide flex-shrink-0 w-[min(480px,84vw)] relative group"
						>
							{/* Main Card */}
							<div className="relative w-full bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl overflow-hidden transition-all duration-500 hover:border-white/40 hover:shadow-2xl hover:shadow-white/20 hover:bg-white/15">
								{/* Image Section */}
								<div className="relative w-full h-[min(320px,56vw)] overflow-hidden">
									<Image
										src={item.image || '/placeholder.svg'}
										alt={item.title}
										fill
										className="object-cover transition-transform duration-700 group-hover:scale-105"
									/>

									{/* Category Badge on Image */}
									<div className="absolute top-6 right-6 z-10">
										<div className="bg-white/20 backdrop-blur-md border border-white/30 rounded-full px-4 py-1.5">
											<span className="text-white font-semibold text-xs uppercase tracking-wider">
												{item.category}
											</span>
										</div>
									</div>

									{/* Slide Number on Image */}
									<div className="absolute top-6 left-6 z-10">
										<span className="text-6xl font-bold text-white/10 group-hover:text-white/20 transition-colors">
											{twoDigits(index + 1)}
										</span>
									</div>
								</div>

								{/* Text Content Below Image */}
								<div className="p-6">
									<h3 className="text-2xl font-bold text-white mb-3">
										{item.title}
									</h3>
									<p className="text-white/80 text-sm leading-relaxed">
										{item.description}
									</p>

									{/* Decorative line */}
									<div className="mt-4">
										<div className="h-1 w-12 bg-white/40 rounded-full group-hover:w-24 group-hover:bg-white/60 transition-all duration-500" />
									</div>
								</div>
							</div>
						</div>
					))}
				</div>
			</div>

			{/* Counter */}
			<div className="absolute bottom-8 right-8 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-6 py-3">
				<span className="text-white font-semibold text-sm">
					<span ref={counterRef}>01</span> /{' '}
					{twoDigits(galleryItems.length)}
				</span>
			</div>
			</div>
		</section>
	)
}
