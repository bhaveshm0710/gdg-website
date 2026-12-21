'use client'

import { useEffect, useEffectEvent, useState } from 'react'
import { Delete } from 'lucide-react'
import { Intro, TimerBar, randomInt, type GameProps } from './shared'

const TIME = 3000

function newQuestion(streak: number) {
	const [aMin, aMax, bMin, bMax] =
		streak < 5
			? [1, 9, 1, 9]
			: streak < 12
				? [2, 20, 1, 9]
				: streak < 20
					? [10, 50, 10, 50]
					: [10, 99, 10, 99]
	return { id: streak, a: randomInt(aMin, aMax), b: randomInt(bMin, bMax) }
}

/** Three seconds to type the sum. One miss ends it. The score is the streak. */
export function QuickMath({ autoStart, onScore, onOver }: GameProps) {
	const [question, setQuestion] = useState(() =>
		autoStart ? newQuestion(0) : null,
	)
	const [typed, setTyped] = useState('')

	const timeUp = useEffectEvent(() => {
		if (question)
			onOver(
				question.id,
				`Time's up: ${question.a} + ${question.b} = ${question.a + question.b}`,
			)
	})
	useEffect(() => {
		if (!question) return
		const timer = setTimeout(() => timeUp(), TIME)
		return () => clearTimeout(timer)
	}, [question])

	const press = (key: string) => {
		if (!question) return
		if (key === 'back') return setTyped(typed.slice(0, -1))
		const next = typed + key
		const answer = String(question.a + question.b)
		if (next === answer) {
			const streak = question.id + 1
			onScore(streak)
			setQuestion(newQuestion(streak))
			setTyped('')
		} else if (next.length >= answer.length) {
			onOver(question.id, `${question.a} + ${question.b} = ${answer}`)
		} else setTyped(next)
	}

	const onKey = useEffectEvent((e: KeyboardEvent) => {
		if ((e.target as Element | null)?.closest?.('input, [role="dialog"]')) return
		if (/^\d$/.test(e.key)) press(e.key)
		else if (e.key === 'Backspace') press('back')
	})
	useEffect(() => {
		const listener = (e: KeyboardEvent) => onKey(e)
		window.addEventListener('keydown', listener)
		return () => window.removeEventListener('keydown', listener)
	}, [])

	if (!question)
		return (
			<Intro symbol="7+5" onStart={() => setQuestion(newQuestion(0))}>
				You get two numbers and 3 seconds to type the sum. One miss ends the
				game. Your score is your streak.
			</Intro>
		)

	return (
		<div className="flex flex-col items-center gap-5">
			<p className="text-7xl sm:text-8xl font-pixel tabular-nums">
				{question.a} + {question.b}
			</p>
			<p
				aria-label="Your answer"
				className="h-14 min-w-28 border-b-4 border-[#98ac97] text-center text-6xl font-pixel tabular-nums text-[#ffde59]"
			>
				{typed}
			</p>
			<div className="w-full max-w-xs">
				<TimerBar key={question.id} ms={TIME} />
			</div>
			<div className="grid grid-cols-3 gap-2 w-full max-w-xs touch-manipulation select-none">
				{['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'back'].map(
					(key) =>
						key ? (
							<button
								key={key}
								type="button"
								aria-label={key === 'back' ? 'Delete' : key}
								// pointerdown answers a few hundredths of a second sooner than click
								onPointerDown={(e) => {
									e.preventDefault()
									press(key)
								}}
								onClick={(e) => e.detail === 0 && press(key)}
								className="px px-metal !m-1 h-14 !text-3xl"
							>
								{key === 'back' ? <Delete size={22} /> : key}
							</button>
						) : (
							<span key="gap" />
						),
				)}
			</div>
		</div>
	)
}
