'use client'

import { useRef } from 'react'
import { Pixels } from '@/components/PixelArt'
import { beep } from '@/lib/beep'
import { collectSignal, useSignals, type SignalId } from '@/lib/signals'
import { useOnScreen } from '@/lib/useOnScreen'
import { cn } from '@/lib/utils'

export const STAR = [
	'....w....',
	'....w....',
	'...www...',
	'..wwwww..',
	'wwwwwwwww',
	'..wwwww..',
	'...www...',
	'....w....',
	'....w....',
]

/** One of the five lost signals: a star that glitches. It is gone once you caught it. */
export function Signal({ id, className }: { id: SignalId; className?: string }) {
	const ref = useRef<HTMLSpanElement>(null)
	const onScreen = useOnScreen(ref)
	const found = useSignals().includes(id)

	return (
		<span ref={ref} className={cn('absolute z-20 block size-12', className)}>
			{!found && (
				<button
					type="button"
					aria-label="A lost signal"
					onClick={() => {
						beep(660)
						setTimeout(() => beep(990, 200), 100)
						collectSignal(id)
					}}
					className="signal grid size-full cursor-pointer place-items-center"
					data-live={onScreen}
				>
					{/* two pictures on top of each other: the graphics chip can fade those by itself */}
					<span aria-hidden="true" className="relative block h-[27px] w-[33px] scale-(--art)">
						<svg
							viewBox="-1 0 11 9"
							shapeRendering="crispEdges"
							className="signal-ghost absolute inset-0"
						>
							<g transform="translate(-1 0)">
								<Pixels rows={STAR} color="#4f6dff" />
							</g>
							<g transform="translate(1 0)">
								<Pixels rows={STAR} color="#ff5757" />
							</g>
						</svg>
						<svg
							viewBox="-1 0 11 9"
							shapeRendering="crispEdges"
							className="signal-star absolute inset-0"
						>
							<Pixels rows={STAR} />
						</svg>
					</span>
				</button>
			)}
		</span>
	)
}
