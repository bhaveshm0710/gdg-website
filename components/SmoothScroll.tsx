'use client'

import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { scrollToElement, setLenis } from '@/lib/smoothScroll'

/**
 * One Lenis for the whole site, driven by GSAP's ticker so scrolling and
 * ScrollTrigger always move in the same frame. Sections must not create their own.
 */
export default function SmoothScroll() {
	useEffect(() => {
		gsap.registerPlugin(ScrollTrigger)
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

		const lenis = new Lenis()
		const raf = (time: number) => lenis.raf(time * 1000)

		lenis.on('scroll', ScrollTrigger.update)
		gsap.ticker.add(raf)
		gsap.ticker.lagSmoothing(0)
		setLenis(lenis)

		return () => {
			gsap.ticker.remove(raf)
			lenis.destroy()
			setLenis(null)
		}
	}, [])

	// Sections change height: another window size, an event filter, a photo that arrives late.
	// The scroll effects below them have to know, so measure again a moment later.
	useEffect(() => {
		let height = 0
		let timer: ReturnType<typeof setTimeout>
		const observer = new ResizeObserver(() => {
			const now = document.documentElement.scrollHeight
			if (Math.abs(now - height) < 2) return
			height = now
			clearTimeout(timer)
			timer = setTimeout(() => ScrollTrigger.refresh(true), 150) // true: not in the middle of a scroll
		})
		observer.observe(document.body)
		return () => {
			clearTimeout(timer)
			observer.disconnect()
		}
	}, [])

	// Links to a section of the page you are already on glide there
	useEffect(() => {
		const onClick = (e: MouseEvent) => {
			if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return
			const link = (e.target as Element | null)?.closest?.('a')
			if (!link?.hash || link.dataset.scroll === 'manual') return
			if (link.origin !== location.origin || link.pathname !== location.pathname)
				return
			const section = document.getElementById(link.hash.slice(1))
			if (!section) return
			e.preventDefault()
			history.pushState(history.state, '', link.hash)
			scrollToElement(section)
		}
		// capture, so it runs before next/link starts a navigation
		document.addEventListener('click', onClick, true)
		return () => document.removeEventListener('click', onClick, true)
	}, [])

	return null
}
