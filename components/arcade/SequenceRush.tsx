
'use client'

import { useEffect, useEffectEvent, useState } from 'react'
import { Intro, TimerBar, type GameProps } from './shared'

const GAME_TIME = 60_000

const TILES = [
	{ name: 'COMET', symbol: '☄', color: '#F5A45D' },
	{ name: 'MOON', symbol: '☾', color: '#A8B8FF' },
	{ name: 'PLANET', symbol: '🪐', color: '#D79AFF' },
	{ name: 'STAR', symbol: '★', color: '#F7D76A' },
]

type Phase = 'intro' | 'show' | 'input'

const randomTile = () =>
    Math.floor(Math.random() * TILES.length)

/** Remember the cosmic signal and repeat it in the correct order. */
export function SequenceRush({ autoStart, onScore, onOver }: GameProps) {
	const [started, setStarted] = useState(autoStart)
	const [phase, setPhase] = useState<Phase>(
		autoStart ? 'show' : 'intro',
	)
	const [sequence, setSequence] = useState<number[]>(() =>
		autoStart ? [randomTile()] : [],
	)
	const [playbackIndex, setPlaybackIndex] = useState(0)
	const [activeTile, setActiveTile] = useState<number | null>(null)
	const [clickedTile, setClickedTile] = useState<number | null>(null)
	const [inputIndex, setInputIndex] = useState(0)
	const [score, setScore] = useState(0)

	const timeUp = useEffectEvent(() => {
		onOver(score, `Mission time expired. You completed ${score} missions.`)
	})

	const playbackStep = useEffectEvent(() => {
		setPlaybackIndex((current) => current + 1)
	})

	// The entire game has one 60-second timer.
	useEffect(() => {
		if (!started) return

		const timer = setTimeout(() => timeUp(), GAME_TIME)
		return () => clearTimeout(timer)
	}, [started])

	// Show each signal in sequence, with a short pause between signals.
	useEffect(() => {
		if (phase !== 'show') return

		if (playbackIndex >= sequence.length) {
			setActiveTile(null)
			setPhase('input')
			return
		}

		setActiveTile(sequence[playbackIndex])

		let pause: ReturnType<typeof setTimeout>

		const flash = setTimeout(() => {
			setActiveTile(null)
			pause = setTimeout(() => playbackStep(), 180)
		}, 520)

		return () => {
			clearTimeout(flash)
			clearTimeout(pause)
		}
	}, [phase, playbackIndex, sequence])

	const start = () => {
		setSequence([randomTile()])
		setPlaybackIndex(0)
		setInputIndex(0)
		setScore(0)
		setActiveTile(null)
		setStarted(true)
		setPhase('show')
	}

	const selectTile = (tile: number) => {
    if (phase !== 'input') return

    setClickedTile(tile)

    setTimeout(() => {
        setClickedTile(null)
    }, 180)

		if (sequence[inputIndex] !== tile) {
			onOver(
				score,
				`Signal mismatch! You completed ${score} missions. The correct signal was ${TILES[sequence[inputIndex]].name}.`,
			)
			return
		}

		// Correct selection, but more signals remain.
		if (inputIndex < sequence.length - 1) {
			setInputIndex((current) => current + 1)
			return
		}

		// Entire sequence matched. Start the next mission.
const nextScore = score + 1
onScore(nextScore)
setScore(nextScore)
setSequence((current) => [
    ...current,
    randomTile(),
])
setInputIndex(0)
setPlaybackIndex(0)
setPhase('show')
	}

	// Keyboard controls: 1, 2, 3 and 4.
	const onKey = useEffectEvent((event: KeyboardEvent) => {
		if ((event.target as Element | null)?.closest?.('input, textarea, [role="dialog"]')) return

		const tile = Number(event.key) - 1
		if (tile >= 0 && tile < TILES.length) selectTile(tile)
	})

	useEffect(() => {
		const listener = (event: KeyboardEvent) => onKey(event)
		window.addEventListener('keydown', listener)
		return () => window.removeEventListener('keydown', listener)
	}, [])

	if (phase === 'intro') {
		return (
			<Intro symbol="✦" onStart={start}>
				Your space mission begins with a cosmic signal.
				Watch the glowing celestial tiles, remember their order,
				and repeat the sequence correctly.
				Each mission adds one new signal. One mistake ends the mission.
				You have 60 seconds. How far can you go?
			</Intro>
		)
	}

	return (
		<div className="flex flex-col items-center gap-5 w-full">
			<div className="w-full max-w-md flex justify-between font-pixel text-sm text-white/80">
				<span>
					{phase === 'show' ? 'WATCH THE SIGNAL' : 'REPEAT THE SIGNAL'}
				</span>
				<span>MISSION {score + 1}</span>
			</div>

			<div className="w-full max-w-md">
				<TimerBar ms={GAME_TIME} />
			</div>

			<p className="text-white/70 text-sm text-center">
				{phase === 'show'
					? 'Observe the cosmic sequence carefully...'
					: `Signal ${inputIndex + 1} of ${sequence.length}`}
			</p>

			<div className="grid grid-cols-2 gap-3 w-full max-w-sm">
				{TILES.map((tile, index) => {
					const active = activeTile === index
const clicked = clickedTile === index

					return (
						<button
							key={tile.name}
							type="button"
							disabled={phase !== 'input'}
							onClick={() => selectTile(index)}
							aria-label={`${tile.name}, key ${index + 1}`}
							className="aspect-square flex flex-col items-center justify-center gap-2 border-4 rounded-lg transition-colors duration-100 disabled:cursor-default touch-manipulation select-none"
							style={{
    borderColor: tile.color,
    borderWidth: clicked ? '6px' : '4px',
    backgroundColor: active
        ? tile.color
        : `${tile.color}20`,
    boxShadow: clicked
        ? `0 0 18px ${tile.color}90`
        : active
            ? `0 0 28px ${tile.color}90`
            : 'none',
    transform: active ? 'scale(1.04)' : 'scale(1)',
}}
						>
							<span
								className="text-5xl sm:text-6xl"
								style={{
									color: active ? '#10172B' : tile.color,
								}}
							>
								{tile.symbol}
							</span>
							<span
								className="font-pixel text-xs"
								style={{
									color: active ? '#10172B' : tile.color,
								}}
							>
								{tile.name}
							</span>
							<span className="text-xs text-white/50">
								{index + 1}
							</span>
						</button>
					)
				})}
			</div>

			<p className="text-center text-white/60 text-sm">
				{phase === 'show'
					? 'Wait until the signal finishes.'
					: 'Select the tiles in the same order.'}
			</p>
		</div>
	)
}
