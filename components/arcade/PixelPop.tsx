
'use client'

import { useEffect, useEffectEvent, useState } from 'react'
import { Intro, TimerBar, type GameProps } from './shared'

const GAME_TIME = 60_000
const INITIAL_TARGET_TIME = 1200
const MIN_TARGET_TIME = 500
const SPEED_STEP = 25

const CELL_KEYS = [
	'1', '2', '3', '4',
	'5', '6', '7', '8',
	'9', 'Q', 'W', 'E',
	'R', 'T', 'Y', 'U',
]

type Phase = 'intro' | 'playing'

const randomCell = () => Math.floor(Math.random() * 16)

export function PixelPop({ autoStart, onScore, onOver }: GameProps) {
	const [phase, setPhase] = useState<Phase>(
		autoStart ? 'playing' : 'intro',
	)
	const [score, setScore] = useState(0)
	const [target, setTarget] = useState(() => randomCell())
	const [targetVersion, setTargetVersion] = useState(0)
	const [feedbackCell, setFeedbackCell] = useState<number | null>(null)

	const targetTime = Math.max(
		MIN_TARGET_TIME,
		INITIAL_TARGET_TIME - score * SPEED_STEP,
	)

	const finish = useEffectEvent((finalScore: number, note: string) => {
		onOver(finalScore, note)
	})

	// Overall 60-second game timer.
	const timeUp = useEffectEvent(() => {
		finish(score, `Time is up! You popped ${score} pixels.`)
	})

	useEffect(() => {
		if (phase !== 'playing') return

		const timer = setTimeout(() => timeUp(), GAME_TIME)
		return () => clearTimeout(timer)
	}, [phase])

	// Each target must be tapped before its visibility time expires.
	const targetMissed = useEffectEvent(() => {
		finish(score, `Target missed! You popped ${score} pixels.`)
	})

	useEffect(() => {
		if (phase !== 'playing') return

		const timer = setTimeout(() => targetMissed(), targetTime)
		return () => clearTimeout(timer)
	}, [phase, target, targetVersion, targetTime])

	const start = () => {
		setScore(0)
		setTarget(randomCell())
		setTargetVersion((current) => current + 1)
		setFeedbackCell(null)
		setPhase('playing')
	}

	const selectCell = (cell: number) => {
		if (phase !== 'playing') return

		if (cell !== target) {
			finish(score, `Wrong pixel! You popped ${score} pixels.`)
			return
		}

		const nextScore = score + 1

		setScore(nextScore)
		onScore(nextScore)

		setFeedbackCell(cell)
		setTimeout(() => setFeedbackCell(null), 120)

		setTarget(randomCell())
		setTargetVersion((current) => current + 1)
	}

	// Keyboard controls: 1-9 and Q, W, E, R, T, Y, U.
	const onKey = useEffectEvent((event: KeyboardEvent) => {
		if (
			(event.target as Element | null)?.closest?.(
				'input, textarea, [role="dialog"]',
			)
		) return

		const key = event.key.toUpperCase()
		const cell = CELL_KEYS.indexOf(key)

		if (cell !== -1) {
			event.preventDefault()
			selectCell(cell)
		}
	})

	useEffect(() => {
		const listener = (event: KeyboardEvent) => onKey(event)

		window.addEventListener('keydown', listener)
		return () => window.removeEventListener('keydown', listener)
	}, [])

	if (phase === 'intro') {
		return (
			<Intro symbol="▦" onStart={start}>
				Ready for a reflex test?
				A single pixel will light up somewhere on the 4×4 grid.
				Tap it before it disappears.
				Every correct tap earns a point, but one wrong tap
				or missed target ends the game.
				You have 60 seconds. How many can you pop?
			</Intro>
		)
	}

	return (
		<div className="flex flex-col items-center gap-5 w-full">
			<div className="w-full max-w-sm">
    <TimerBar ms={GAME_TIME} />
</div>
<div className="w-full max-w-md flex justify-between font-pixel text-sm text-white/80">
    <span>PIXEL POP</span>
    <span>SCORE: {score}</span>
</div>

			<div className="flex justify-between items-center w-full max-w-sm">
				<p className="text-white/70 text-sm">
					POP THE LIT PIXEL!
				</p>
				<p className="text-white/50 text-xs">
					{targetTime} ms
				</p>
			</div>

			<div
				className="grid grid-cols-4 gap-2 sm:gap-3 w-full max-w-sm"
				aria-label="Pixel Pop 4 by 4 game grid"
			>
				{CELL_KEYS.map((key, index) => {
					const active = target === index
					const clicked = feedbackCell === index

					return (
						<button
							key={key}
							type="button"
							onClick={() => selectCell(index)}
							aria-label={`Pixel ${index + 1}, key ${key}`}
							className="aspect-square rounded-sm border-2 transition-colors duration-75 flex items-center justify-center touch-manipulation"
							style={{
								backgroundColor: active
									? '#8B5CF6'
									: '#17233B',
								borderColor: clicked
									? '#FFFFFF'
									: active
										? '#C4B5FD'
										: '#334155',
								boxShadow: active
									? '0 0 18px #8B5CF6AA'
									: clicked
										? '0 0 12px #FFFFFF80'
										: 'none',
							}}
						>
							<span
								className="font-pixel text-xs"
								style={{
									color: active ? '#FFFFFF' : '#64748B',
								}}
							>
								{active ? '✦' : ''}
							</span>
						</button>
					)
				})}
			</div>

			<p className="text-center text-white/50 text-xs">
				Use your mouse, touchscreen or keyboard.
			</p>
		</div>
	)
}

