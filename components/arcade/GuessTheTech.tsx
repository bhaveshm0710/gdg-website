'use client'

import { useEffect, useState } from 'react'
import { TECH } from '@/data/arcade'
import { Intro, answerClass, buttonClass, shuffle, type GameProps } from './shared'

const ROUNDS = 8
const CLUE_EVERY = 4000

const newGame = () =>
	shuffle(TECH)
		.slice(0, ROUNDS)
		.map((tech) => ({
			...tech,
			options: shuffle([
				tech.name,
				...shuffle(TECH.filter((other) => other.name !== tech.name))
					.slice(0, 3)
					.map((other) => other.name),
			]),
		}))

/** Up to three clues. The fewer you need, the more points you get. */
export function GuessTheTech({ autoStart, onScore, onOver }: GameProps) {
	const [game, setGame] = useState(() => (autoStart ? newGame() : null))
	const [round, setRound] = useState(0)
	const [clues, setClues] = useState(1)
	const [points, setPoints] = useState(0)
	// undefined while guessing, null when the time ran out
	const [answer, setAnswer] = useState<string | null | undefined>()
	const answered = answer !== undefined

	useEffect(() => {
		if (!game || answered) return
		const timer = setTimeout(
			() => (clues < 3 ? setClues(clues + 1) : setAnswer(null)),
			CLUE_EVERY,
		)
		return () => clearTimeout(timer)
	}, [game, round, clues, answered])

	if (!game)
		return (
			<Intro symbol="?" onStart={() => setGame(newGame())}>
				Name the technology. A new clue appears every 4 seconds: you get 3
				points after one clue, 2 after two and 1 after three. {ROUNDS} rounds.
			</Intro>
		)

	const tech = game[round]
	const right = answer === tech.name
	const worth = 4 - clues

	const choose = (option: string) => {
		setAnswer(option)
		if (option !== tech.name) return
		setPoints(points + worth)
		onScore(points + worth)
	}

	const next = () => {
		if (round === ROUNDS - 1)
			return onOver(points, `${points} of ${ROUNDS * 3} possible points`)
		setRound(round + 1)
		setClues(1)
		setAnswer(undefined)
	}

	return (
		<div className="w-full max-w-2xl mx-auto">
			<p className="text-white/60 font-semibold">
				Round {round + 1} of {ROUNDS}
			</p>
			<ol className="mt-4 space-y-2 text-lg" aria-live="polite">
				{tech.clues.map((clue, index) => (
					<li
						key={clue}
						className={` border px-5 py-3 ${
							index < clues || answered
								? 'border-[#98ac97] bg-[#283438] text-white'
								: 'border-dashed border-[#6c7e72] text-[#98ac97]'
						}`}
					>
						{index < clues || answered ? clue : `Clue ${index + 1}`}
					</li>
				))}
			</ol>
			<div className="mt-5 grid gap-3 sm:grid-cols-2">
				{tech.options.map((option) => (
					<button
						key={option}
						type="button"
						disabled={answered}
						onClick={() => choose(option)}
						className={answerClass(
							!answered
								? 'open'
								: option === tech.name
									? 'right'
									: option === answer
										? 'wrong'
										: 'other',
						)}
					>
						{option}
					</button>
				))}
			</div>
			<div className="mt-6 min-h-14 flex flex-wrap items-center justify-between gap-4">
				{answered && (
					<>
						<p className="text-lg" aria-live="polite">
							<strong>
								{right
									? `+${worth} ${worth === 1 ? 'point' : 'points'}. `
									: answer
										? 'Not quite. '
										: "Time's up. "}
							</strong>
							It is {tech.name}.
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
