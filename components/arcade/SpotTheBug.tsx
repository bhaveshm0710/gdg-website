'use client'

import { useEffect, useState } from 'react'
import { BUGS } from '@/data/arcade'
import { cn } from '@/lib/utils'
import { Intro, TimerBar, buttonClass, shuffle, type GameProps } from './shared'

const ROUNDS = 6
const SECONDS = 20

const newGame = () => shuffle(BUGS).slice(0, ROUNDS)

/** Tap the buggy line. 10 points, plus one for every second left. */
export function SpotTheBug({ autoStart, onScore, onOver }: GameProps) {
	const [game, setGame] = useState(() => (autoStart ? newGame() : null))
	const [round, setRound] = useState(0)
	const [left, setLeft] = useState(SECONDS)
	const [points, setPoints] = useState(0)
	const [picked, setPicked] = useState<number | null>(null) // 0 = ran out of time
	const answered = picked !== null

	useEffect(() => {
		if (!game || answered) return
		const timer = setTimeout(
			() => (left > 1 ? setLeft(left - 1) : setPicked(0)),
			1000,
		)
		return () => clearTimeout(timer)
	}, [game, round, left, answered])

	if (!game)
		return (
			<Intro symbol="{ }" onStart={() => setGame(newGame())}>
				Every snippet has one buggy line. Tap it within {SECONDS} seconds: 10
				points, plus one for each second left. {ROUNDS} rounds.
			</Intro>
		)

	const bug = game[round]
	const right = picked === bug.line

	const pick = (line: number) => {
		setPicked(line)
		if (line !== bug.line) return
		setPoints(points + 10 + left)
		onScore(points + 10 + left)
	}

	const next = () => {
		if (round === ROUNDS - 1)
			return onOver(points, `${points} points in ${ROUNDS} rounds`)
		setRound(round + 1)
		setLeft(SECONDS)
		setPicked(null)
	}

	return (
		<div className="w-full max-w-3xl mx-auto">
			<div className="flex justify-between text-white/60 font-semibold mb-3">
				<span>
					Round {round + 1} of {ROUNDS}, {bug.language}
				</span>
				<span className="tabular-nums">{left}s</span>
			</div>
			<TimerBar key={round} ms={SECONDS * 1000} paused={answered} />
			<div
				role="group"
				aria-label="Tap the buggy line"
				className="mt-5 border-4 border-[#6c7e72] bg-[#080d0a] overflow-x-auto py-3"
			>
				<div className="min-w-max">
					{bug.code.split('\n').map((code, index) => {
						const line = index + 1
						return (
							<button
								key={line}
								type="button"
								disabled={answered}
								onClick={() => pick(line)}
								className={cn(
									'flex w-full gap-4 px-4 py-2 text-left font-mono text-sm sm:text-base whitespace-pre',
									!answered && 'hover:bg-[#283438] active:bg-[#405147]',
									answered && line === bug.line && 'bg-[#0F9D58]/40',
									answered &&
										line === picked &&
										!right &&
										'bg-[#DB4437]/40',
								)}
							>
								<span className="w-5 text-right text-white/40 select-none">
									{line}
								</span>
								<code>{code || ' '}</code>
							</button>
						)
					})}
				</div>
			</div>
			<div className="mt-6 min-h-20 flex flex-wrap items-center justify-between gap-4">
				{answered && (
					<>
						<p
							className="flex-1 min-w-60 leading-relaxed text-white/90"
							aria-live="polite"
						>
							<strong className="text-white">
								{right
									? `+${10 + left} points. `
									: picked
										? 'Not that one. '
										: "Time's up. "}
							</strong>
							Line {bug.line}: {bug.why}
						</p>
						<button
							type="button"
							autoFocus
							onClick={next}
							className={buttonClass}
						>
							{round === ROUNDS - 1 ? 'See your score' : 'Next'}
						</button>
					</>
				)}
			</div>
		</div>
	)
}
