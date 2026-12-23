'use client'

import { type PointerEvent, useRef } from 'react'

/** Steps from the middle, the short way round: after the last one comes the first. */
export function stepsAway(index: number, active: number, count: number) {
	const half = Math.floor(count / 2)
	return ((index - active + half + count) % count) - half
}

/**
 * Makes a row that can be dragged sideways. The row follows the finger or the mouse, and when it
 * is let go far enough away, onSwipe gets 1 for the next one or -1 for the one before.
 * Put `area` on the part that can be touched, and `rowRef` on the part that moves.
 */
export function useSwipe(onSwipe: (by: 1 | -1) => void) {
	const rowRef = useRef<HTMLDivElement>(null)
	const dragStart = useRef<number | null>(null)
	const dragged = useRef(false) // so that a drag does not count as a click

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
		if (Math.abs(distance) > 40) onSwipe(distance < 0 ? 1 : -1)
	}

	return {
		rowRef,
		dragged,
		area: {
			onPointerDown: (e: PointerEvent) => {
				if (e.button !== 0) return
				dragStart.current = e.clientX
				dragged.current = false
			},
			onPointerMove: (e: PointerEvent) => onDrag(e.clientX),
			onPointerUp: (e: PointerEvent) => onDrop(e.clientX),
			onPointerLeave: (e: PointerEvent) => onDrop(e.clientX),
			onPointerCancel: () => onDrop(),
		},
	}
}
