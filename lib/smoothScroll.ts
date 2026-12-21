import type Lenis from 'lenis'

// The whole site shares the one Lenis instance created in components/SmoothScroll.tsx.
let lenis: Lenis | null = null

export function setLenis(instance: Lenis | null) {
	lenis = instance
}

/** Stops page scrolling while a full-screen overlay (menu, terminal, chat) is open. */
export function lockScroll() {
	lenis?.stop()
	document.documentElement.style.overflow = 'hidden'
}

export function unlockScroll() {
	document.documentElement.style.overflow = ''
	lenis?.start()
}

export function scrollToElement(
	target: HTMLElement | string,
	{ immediate = false, offset = 0 } = {},
) {
	const el =
		typeof target === 'string'
			? document.querySelector<HTMLElement>(target)
			: target
	if (!el) return
	if (lenis) {
		lenis.resize() // the page may have just grown, and Lenis notices that a moment later
		lenis.scrollTo(el, { immediate, offset, force: true })
		return
	}
	window.scrollTo({
		top: el.getBoundingClientRect().top + window.scrollY + offset,
		behavior: immediate ? 'instant' : 'smooth',
	})
}
