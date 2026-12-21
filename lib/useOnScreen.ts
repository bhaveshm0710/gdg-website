'use client'

import { useEffect, useState, type RefObject } from 'react'

/** True while the element is on (or near) the screen. Used to pause loops nobody can see. */
export function useOnScreen(
	ref: RefObject<Element | null>,
	{ initial = false, rootMargin = '100px' } = {},
) {
	const [onScreen, setOnScreen] = useState(initial)

	useEffect(() => {
		const el = ref.current
		if (!el) return
		const observer = new IntersectionObserver(
			([entry]) => setOnScreen(entry.isIntersecting),
			{ rootMargin },
		)
		observer.observe(el)
		return () => observer.disconnect()
	}, [ref, rootMargin])

	return onScreen
}
