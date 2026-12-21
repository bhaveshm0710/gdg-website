import { useEffect, useState } from 'react'

/** true while scrolling down, so floating buttons can move out of the way of the content. */
export function useHideOnScroll() {
	const [hidden, setHidden] = useState(false)

	useEffect(() => {
		let last = window.scrollY
		const onScroll = () => {
			const y = window.scrollY
			if (Math.abs(y - last) < 8) return
			setHidden(y > last && y > 80)
			last = y
		}
		window.addEventListener('scroll', onScroll, { passive: true })
		return () => window.removeEventListener('scroll', onScroll)
	}, [])

	return hidden
}
