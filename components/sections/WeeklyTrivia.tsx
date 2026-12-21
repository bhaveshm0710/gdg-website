'use client'

import { useState } from 'react'
import Link from 'next/link'
import { currentTrivia } from '@/data/trivia'
import { Paper } from '@/components/pixel'
import { cn } from '@/lib/utils'
import { readStore, writeStore } from '@/lib/store'

export function WeeklyTrivia() {
	const [item] = useState(() => currentTrivia())
	const [picked, setPicked] = useState<number | null>(() =>
		readStore<number | null>(`trivia:${item.week}`, null),
	)
	const answered = picked !== null

	const choose = (index: number) => {
		if (answered) return
		setPicked(index)
		writeStore(`trivia:${item.week}`, index)
	}

	return (
		<section id="trivia" className="relative py-20 px-4">
			<div className="max-w-3xl mx-auto"><Paper className="p-6 sm:p-10">
				<h2 className="px px-red">This week&apos;s trivia</h2>
				<p className="mt-5 text-xl sm:text-2xl font-bold leading-snug">
					{item.question}
				</p>
				<div className="mt-6 grid gap-3 sm:grid-cols-2">
					{item.options.map((option, index) => (
						<button
							key={option}
							type="button"
							disabled={answered}
							onClick={() => choose(index)}
							className={cn(
								'border-4 border-black px-5 py-3 text-left font-pixel text-2xl',
								!answered && 'bg-white hover:bg-[#ffde59]',
								answered &&
									(index === item.answer
										? 'bg-[#7ed957]'
										: index === picked
											? 'bg-[#ff8a92]'
											: 'bg-white opacity-50'),
							)}
						>
							{option}
						</button>
					))}
				</div>
				<p
					aria-live="polite"
					className="mt-5 min-h-[3rem] leading-relaxed"
				>
					{answered && (
						<>
							<strong>
								{picked === item.answer ? 'Correct! ' : 'Not quite. '}
							</strong>
							{item.short} The story behind it is in this week&apos;s{' '}
							<Link
								href="/newsletter"
								className="font-bold underline"
							>
								newsletter
							</Link>
							.
						</>
					)}
				</p>
			</Paper></div>
		</section>
	)
}
