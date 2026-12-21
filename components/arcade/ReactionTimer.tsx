'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { randomInt, type GameProps } from './shared'

const TRIES = 5
type Phase = 'ready' | 'wait' | 'go' | 'early'

/** Tap when it turns green, five times. The score is the average. */
export function ReactionTimer({ autoStart, onScore, onOver }: GameProps) {
	const [phase, setPhase] = useState<Phase>(autoStart ? 'wait' : 'ready')
	const [times, setTimes] = useState<number[]>([])
	const greenAt = useRef(0)

	useEffect(() => {
		if (phase === 'wait') {
			const timer = setTimeout(() => setPhase('go'), randomInt(1300, 3800))
			return () => clearTimeout(timer)
		}
		if (phase === 'go') {
			// start the clock on the frame that shows green, not before it
			const frame = requestAnimationFrame((time) => {
				greenAt.current = time
			})
			return () => {
				cancelAnimationFrame(frame)
				greenAt.current = 0
			}
		}
	}, [phase])

	const tap = (at: number) => {
		if (phase === 'ready' || phase === 'early') return setPhase('wait')
		if (phase === 'wait') return setPhase('early')
		if (!greenAt.current) return // tapped before green was on screen
		const next = [...times, Math.max(1, Math.round(at - greenAt.current))]
		const average = Math.round(next.reduce((a, b) => a + b, 0) / next.length)
		setTimes(next)
		onScore(average)
		if (next.length === TRIES)
			onOver(average, `Your fastest tap was ${Math.min(...next)} ms`)
		else setPhase('ready')
	}

	const last = times.at(-1)
	const text = {
		ready: last ? `${last} ms` : 'Tap to start',
		wait: 'Wait for green',
		go: 'TAP!',
		early: 'Too soon!',
	}[phase]
	const hint = {
		ready: last
			? `Tap for try ${times.length + 1} of ${TRIES}`
			: `Tap as soon as it turns green. ${TRIES} tries, and your score is the average.`,
		wait: '',
		go: '',
		early: 'Tap to try again',
	}[phase]

	return (
		<div>
			<button
				type="button"
				onPointerDown={(e) => {
					e.preventDefault()
					tap(e.timeStamp)
				}}
				onKeyDown={(e) => {
					if ((e.key !== ' ' && e.key !== 'Enter') || e.repeat) return
					e.preventDefault()
					tap(e.timeStamp)
				}}
				className={cn(
					'w-full h-80 border-4 flex flex-col items-center justify-center gap-4 px-6 text-white touch-manipulation select-none',
					{
						ready: 'border-[#98ac97] bg-[#283438]',
						wait: 'border-[#DB4437] bg-[#DB4437]/40',
						go: 'border-[#0F9D58] bg-[#0F9D58]',
						early: 'border-[#F9AB00] bg-[#F9AB00]/25',
					}[phase],
				)}
			>
				<span className="text-5xl sm:text-6xl font-pixel">{text}</span>
				<span className="text-white/80 max-w-sm min-h-12">{hint}</span>
			</button>
			<ol className="mt-4 grid grid-cols-5 gap-2 text-center text-sm tabular-nums">
				{Array.from({ length: TRIES }, (_, index) => (
					<li
						key={index}
						className="border-2 border-[#6c7e72] bg-[#283438] py-2 text-white/80"
					>
						{times[index] ? `${times[index]} ms` : index + 1}
					</li>
				))}
			</ol>
		</div>
	)
}
