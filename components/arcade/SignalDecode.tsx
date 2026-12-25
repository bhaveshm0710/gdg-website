
'use client'

import { useEffect, useEffectEvent, useState } from 'react'
import { Intro, type GameProps } from './shared'

const MAX_MISSIONS = 10

// Permanent symbol-to-letter-and-number mapping.
const SYMBOL_KEY = [
	{ symbol: '◆', letter: 'A', number: 1 },
	{ symbol: '◇', letter: 'E', number: 2 },
	{ symbol: '△', letter: 'I', number: 3 },
	{ symbol: '○', letter: 'O', number: 4 },
	{ symbol: '☆', letter: 'R', number: 5 },
	{ symbol: '⬡', letter: 'T', number: 6 },
]

const WORDS = [
	'RATE',
	'TIER',
	'TIRE',
	'TEAR',
	'RITE',
	'RIOT',
	'TARE',
	'ROTE',
	'TORE',
	'AREA',
	'RARE',
]

type Round = {
	word: string
	options: string[]
	transmission: string[]
}

type Phase = 'intro' | 'playing'

const shuffle = <T,>(items: T[]): T[] => {
	const result = [...items]

	for (let i = result.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1))
		;[result[i], result[j]] = [result[j], result[i]]
	}

	return result
}

// Encode a specific word using the permanent symbol mapping.
const createRound = (word: string): Round => {
	const transmission = [...word].map((letter) => {
		const matchingSymbol = SYMBOL_KEY.find(
			(item) => item.letter === letter,
		)

		return matchingSymbol!.symbol
	})

	const distractors = shuffle(
		WORDS.filter((item) => item !== word),
	).slice(0, 3)

	return {
		word,
		transmission,
		options: shuffle([word, ...distractors]),
	}
}

// Create 10 unique questions for each game session.
const createGameRounds = (): Round[] => {
	const selectedWords = shuffle(WORDS).slice(0, MAX_MISSIONS)

	return selectedWords.map((word) => createRound(word))
}

/** Decode alien transmissions using a permanent translation key. */
export function SignalDecode({ autoStart, onScore, onOver }: GameProps) {
	const [phase, setPhase] = useState<Phase>(
		autoStart ? 'playing' : 'intro',
	)

	const [score, setScore] = useState(0)
	const [rounds, setRounds] = useState<Round[]>(createGameRounds)

	const round = rounds[score]

	const finish = useEffectEvent((note: string) => {
		onOver(score, note)
	})

	const start = () => {
		setScore(0)
		onScore(0)
		setRounds(createGameRounds())
		setPhase('playing')
	}

	const selectAnswer = (answer: string) => {
		if (phase !== 'playing' || !round) return

		if (answer !== round.word) {
			finish(
				`Incorrect decode! The correct transmission was ${round.word}. You decoded ${score} signals.`,
			)
			return
		}

		const nextScore = score + 1

		setScore(nextScore)
		onScore(nextScore)

		if (nextScore >= MAX_MISSIONS) {
			onOver(
				nextScore,
				'All 10 missions completed! You successfully decoded every transmission.',
			)
		}
	}

	// Keyboard controls: keys 1, 2, 3 and 4.
	const onKey = useEffectEvent((event: KeyboardEvent) => {
		if (
			(event.target as Element | null)?.closest?.(
				'input, textarea, [role="dialog"]',
			)
		) return

		const optionIndex = Number(event.key) - 1

		if (optionIndex >= 0 && optionIndex < 4 && round) {
			event.preventDefault()
			selectAnswer(round.options[optionIndex])
		}
	})

	useEffect(() => {
		const listener = (event: KeyboardEvent) => onKey(event)

		window.addEventListener('keydown', listener)

		return () => window.removeEventListener('keydown', listener)
	}, [])

	if (phase === 'intro') {
		return (
			<div className="flex flex-col items-center text-center gap-4 py-2">
				<p className="font-pixel text-7xl sm:text-8xl text-[#ffde59]">
					⌘
				</p>

				<p className="max-w-md text-base sm:text-lg text-white/85 leading-relaxed">
					An unknown transmission has reached your terminal.
					Every alien symbol has a fixed letter and number.
					Study the translation key, decode each transmission,
					and select the correct word.
					You have 10 unique missions to complete.
					One incorrect answer ends communication.
					Take your time. Accuracy is everything.
				</p>

				<button
					type="button"
					onClick={start}
					className="px !px-7"
				>
					Start
				</button>
			</div>
		)
	}

	return (
		<div className="flex flex-col items-center gap-3 w-full">

			{/* Mission progress */}
			<div className="w-full max-w-md flex flex-col gap-2">
				<div className="flex justify-between items-center text-base sm:text-lg text-white/90 font-pixel">
					<span>MISSION PROGRESS</span>
					<span className="text-cyan-300 tabular-nums">
						{score} / {MAX_MISSIONS}
					</span>
				</div>

				<div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
					<div
						className="h-full rounded-full bg-cyan-400 transition-all duration-300"
						style={{
							width: `${(score / MAX_MISSIONS) * 100}%`,
						}}
					/>
				</div>
			</div>

			{/* Game title and score */}
			<div className="w-full max-w-md flex justify-between items-center gap-2 font-pixel text-base sm:text-lg text-white">
				<span className="text-cyan-300">
					SIGNAL DECODE
				</span>

				<span className="text-sm sm:text-base tabular-nums">
					DECODED: {score} / {MAX_MISSIONS}
				</span>
			</div>

			{/* Alien transmission */}
			<div className="w-full max-w-md rounded-xl border border-cyan-400/40 bg-cyan-400/5 p-4 sm:p-5">
				<p className="text-cyan-300 text-base sm:text-lg text-center font-pixel mb-3">
					DECODE THIS MESSAGE
				</p>

				<div className="flex justify-center flex-wrap gap-3">
					{round?.transmission.map((symbol, index) => (
						<div
							key={`${index}-${symbol}`}
							className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center rounded-lg border border-cyan-400/50 bg-slate-900 text-3xl sm:text-4xl text-cyan-300"
						>
							{symbol}
						</div>
					))}
				</div>
			</div>

			{/* Permanent decoding key */}
			<div className="w-full max-w-md">
				<p className="text-white/90 text-base sm:text-lg text-center font-pixel mb-3">
					PERMANENT TRANSLATION KEY
				</p>

				<div className="grid grid-cols-3 gap-2 sm:gap-3">
					{SYMBOL_KEY.map((item) => (
						<div
							key={item.symbol}
							className="min-h-[64px] flex items-center justify-center gap-2 sm:gap-3 rounded-lg border border-white/15 bg-white/5 py-2 px-2"
						>
							<span className="text-3xl sm:text-4xl text-purple-300">
								{item.symbol}
							</span>

							<div className="flex flex-col items-center gap-1">
								<span className="font-pixel text-lg sm:text-xl text-white">
									{item.letter}
								</span>

								<span className="text-white/65 text-base">
									{item.number}
								</span>
							</div>
						</div>
					))}
				</div>
			</div>

			{/* Answer choices */}
			<div className="w-full max-w-md">
				<p className="text-white/90 text-base sm:text-lg text-center font-pixel mb-3">
					SELECT THE DECODED WORD
				</p>

				<div className="grid grid-cols-2 gap-3">
					{round?.options.map((option, index) => (
						<button
							key={option}
							type="button"
							onClick={() => selectAnswer(option)}
							className="min-h-16 sm:min-h-[72px] rounded-lg border-2 border-purple-400/40 bg-purple-400/10 px-3 py-2 text-white font-pixel text-lg sm:text-xl hover:bg-purple-400/25 hover:border-purple-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 active:scale-[0.98] transition-all duration-150 touch-manipulation select-none"
						>
							<span className="text-purple-300 mr-2">
								{index + 1}.
							</span>
							{option}
						</button>
					))}
				</div>
			</div>

			<p className="text-white/55 text-sm text-center">
				Use your mouse, touchscreen or keys 1–4.
			</p>
		</div>
	)
}
