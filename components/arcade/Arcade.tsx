'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Monitor } from '@/components/pixel'
import { readStore, writeStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { GuessTheTech } from './GuessTheTech'
import { QuickMath } from './QuickMath'
import { ReactionTimer } from './ReactionTimer'
import { ShareScore } from './ShareScore'
import { SpotTheBug } from './SpotTheBug'
import { SequenceRush } from './SequenceRush'
import { PixelPop } from './PixelPop'
import { SignalDecode } from './SignalDecode'
import { ReverseCommand } from './ReverseCommand'


const GAMES = [
	{
		id: 'quick-math',
		name: 'Quick Math',
		key: 'px-blue',
		Game: QuickMath,
		lowerIsBetter: false,
		format: (score: number) => `${score} in a row`,
		line: (score: number) => `I got ${score} in a row in Quick Math`,
	},
	{
		id: 'reaction',
		name: 'Reaction Timer',
		key: '',
		Game: ReactionTimer,
		lowerIsBetter: true,
		format: (score: number) => `${score} ms`,
		line: (score: number) => `My reaction time is ${score} ms`,
	},
	{
		id: 'guess-the-tech',
		name: 'Guess the Tech',
		key: 'px-green',
		Game: GuessTheTech,
		lowerIsBetter: false,
		format: (score: number) => `${score} points`,
		line: (score: number) => `I scored ${score} points in Guess the Tech`,
	},
	{
		id: 'spot-the-bug',
		name: 'Spot the Bug',
		key: 'px-red',
		Game: SpotTheBug,
		lowerIsBetter: false,
		format: (score: number) => `${score} points`,
		line: (score: number) => `I scored ${score} points in Spot the Bug`,
	},
	{
		id: 'sequence-rush',
		name: 'Sequence Rush',
		key: 'px-blue',
		Game: SequenceRush,
		lowerIsBetter: false,
		format: (score: number) => `${score} missions`,
		line: (score: number) =>
			`I completed ${score} missions in Sequence Rush`,
	},
	{
    id: 'pixel-pop',
    name: 'Pixel Pop',
    key: 'px-purple',
    Game: PixelPop,
    lowerIsBetter: false,
    format: (score: number) => `${score} pixels`,
    line: (score: number) =>
        `I popped ${score} pixels in Pixel Pop`,
},
    {
    id: 'signal-decode',
    name: 'Signal Decode',
    key: 'px-blue',
    Game: SignalDecode,
    lowerIsBetter: false,
    format: (score: number) => `${score} signals`,
    line: (score: number) =>
        `I decoded ${score} signals in Signal Decode`,
},
{
  id: 'reverse-command',
  name: 'Reverse Command',
  key: 'px-cyan',
  Game: ReverseCommand,
  lowerIsBetter: false,
  format: (score: number) => `${score} commands`,
  line: (score: number) =>
    `I reversed ${score} commands in Reverse Command`,
},
	
] as const

type Best = Partial<Record<string, number>>
type Result = { score: number; note: string; newBest: boolean }

export function Arcade() {
	const [index, setIndex] = useState(0)
	const [run, setRun] = useState(0) // each game played gets a fresh component
	const [score, setScore] = useState(0)
	const [result, setResult] = useState<Result | null>(null)
	const [best, setBest] = useState<Best>({})
	const stageRef = useRef<HTMLDivElement>(null)
	const game = GAMES[index]

	const open = useCallback((next: number) => {
		setIndex(next)
		setRun(0)
		setScore(0)
		setResult(null)
	}, [])

	// Best scores live in this browser, and links like /arcade#reaction open one game
	useEffect(() => {
		const fromAddress = () => {
			const found = GAMES.findIndex((g) => g.id === location.hash.slice(1))
			if (found >= 0) open(found)
		}
		const timer = setTimeout(() => {
			setBest(readStore<Best>('arcade-best', {}))
			fromAddress()
		})
		window.addEventListener('hashchange', fromAddress)
		return () => {
			clearTimeout(timer)
			window.removeEventListener('hashchange', fromAddress)
		}
	}, [open])

	const choose = (next: number) => {
		open(next)
		history.replaceState(history.state, '', `#${GAMES[next].id}`)
		// on phones the game sits below the list
		if (window.innerWidth < 1024)
			stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
	}

	const onOver = (final: number, note: string) => {
		const previous = best[game.id]
		const newBest =
			final > 0 &&
			(previous === undefined ||
				(game.lowerIsBetter ? final < previous : final > previous))
		if (newBest) {
			const next = { ...best, [game.id]: final }
			setBest(next)
			writeStore('arcade-best', next)
		}
		setResult({ score: final, note, newBest })
	}

	const playAgain = () => {
		setResult(null)
		setScore(0)
		setRun(run + 1)
	}

	return (
		<div className="max-w-5xl mx-auto px-4 pb-32">
			<div className="plate grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-5 px-5 py-6 sm:px-8">
				{GAMES.map((item, position) => (
					<div key={item.id} className="flex flex-col text-center">
						<button
							type="button"
							aria-pressed={position === index}
							onClick={() => choose(position)}
							className={cn(
								'px !px-2 min-h-14',
								position === index ? item.key : 'px-metal',
							)}
						>
							{item.name}
						</button>
						<span className="font-print mt-2 text-sm text-white/85">
							{best[item.id] === undefined
								? 'Not played yet'
								: `Best: ${item.format(best[item.id]!)}`}
						</span>
					</div>
				))}
			</div>

			<div ref={stageRef} className="mt-8 scroll-mt-4">
				<Monitor className="flex min-h-[560px] flex-col p-5 sm:p-9">
				<div className="flex items-start justify-between gap-4 mb-6 font-pixel">
					<h2 className="text-3xl sm:text-4xl text-white">{game.name}</h2>
					<dl className="flex gap-6 text-right">
						<div>
							<dt>Score</dt>
							<dd className="text-3xl text-white tabular-nums">{score}</dd>
						</div>
						<div>
							<dt>Best</dt>
							<dd className="text-3xl text-white tabular-nums">
								{best[game.id] ?? 0}
							</dd>
						</div>
					</dl>
				</div>

				<div className="flex-1 flex flex-col justify-center">
					{result ? (
						<div className="flex flex-col items-center text-center gap-6">
							<p className="text-white/70 text-lg">{result.note}</p>
							<p className="text-6xl sm:text-8xl font-pixel ">
								{game.format(result.score)}
							</p>
							{result.newBest && (
								<p className="font-pixel text-3xl text-[#ffde59]">
									New best!
								</p>
							)}
							<ShareScore
								game={game.name}
								gameId={game.id}
								score={game.format(result.score)}
								line={game.line(result.score)}
							/>
							<button
								type="button"
								onClick={playAgain}
								className="px"
							>
								Play again
							</button>
						</div>
					) : (
						<game.Game
							key={`${game.id}-${run}`}
							autoStart={run > 0}
							onScore={setScore}
							onOver={onOver}
						/>
					)}
				</div>
				</Monitor>
			</div>
		</div>
	)
}
