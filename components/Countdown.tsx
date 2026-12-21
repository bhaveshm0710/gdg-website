'use client'

import { useEffect, useState } from 'react'

const split = (ms: number) => {
	const s = Math.max(0, Math.floor(ms / 1000))
	return [
		['Days', Math.floor(s / 86400)],
		['Hours', Math.floor(s / 3600) % 24],
		['Minutes', Math.floor(s / 60) % 60],
		['Seconds', s % 60],
	] as const
}

interface CountdownProps {
	to: string
	onDone?: () => void
	size?: 'normal' | 'projector'
}

/** Live countdown. Only this small component re-renders each second. */
export function Countdown({ to, onDone, size = 'normal' }: CountdownProps) {
	const target = Date.parse(to)
	const [now, setNow] = useState(() => Date.now())
	const done = now >= target

	useEffect(() => {
		if (done) return
		const timer = setInterval(() => setNow(Date.now()), 1000)
		return () => clearInterval(timer)
	}, [done])

	useEffect(() => {
		if (done) onDone?.()
	}, [done, onDone])

	const big = size === 'projector'

	return (
		<div
			role="timer"
			className={`grid grid-cols-4 ${big ? 'gap-6' : 'gap-2 sm:gap-3 max-w-md'}`}
		>
			{split(target - now).map(([label, value]) => (
				<div
					key={label}
					className={`border-4 border-[#080d0a] bg-[#101a13] text-center ${
						big ? 'px-6 py-8' : 'px-1 py-3'
					}`}
				>
					<div
						className={`font-pixel text-[#a9e7a0] tabular-nums ${
							big ? 'text-[9vw] leading-none' : 'text-3xl sm:text-4xl'
						}`}
						suppressHydrationWarning
					>
						{String(value).padStart(2, '0')}
					</div>
					<div
						className={`text-[#cfe3cd] font-pixel ${
							big
								? 'text-2xl mt-3'
								: 'text-sm sm:text-base'
						}`}
					>
						{label}
					</div>
				</div>
			))}
		</div>
	)
}
