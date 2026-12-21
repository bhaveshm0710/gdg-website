'use client'

import { useCallback, useEffect, useState } from 'react'
import { Countdown } from '@/components/Countdown'
import { nextEvent } from '@/lib/events'
import { SHOW_SAMPLES } from '@/lib/samples'

type Mission = {
	sample?: boolean
	event: string
	start: string
	end: string
	announcements: { time: string; text: string }[]
	leaderboard: { team: string; score: number }[]
}

/** With nothing set up for today, count down to the next event on the site. */
const fallback = (): Mission | null => {
	const event = nextEvent()
	return event
		? {
				event: event.title,
				start: event.start,
				end: event.end,
				announcements: [],
				leaderboard: [],
			}
		: null
}

export function MissionControl() {
	const [mission, setMission] = useState<Mission | null | undefined>()
	const [now, setNow] = useState(0)

	useEffect(() => {
		const load = async () => {
			setNow(Date.now())
			try {
				const response = await fetch('/mission-control.json', {
					cache: 'no-store',
				})
				const data: Mission = await response.json()
				const over = Date.parse(data.end) < Date.now()
				setMission(
					over || (data.sample && !SHOW_SAMPLES) ? fallback() : data,
				)
			} catch {
				// keep whatever is on the projector if the Wi-Fi drops
				setMission((current) => current ?? fallback())
			}
		}
		load()
		const timer = setInterval(load, 30_000)
		return () => clearInterval(timer)
	}, [])

	const onDone = useCallback(() => setNow(Date.now()), [])

	if (mission === undefined) return <div className="min-h-[70vh]" />
	if (mission === null)
		return (
			<p className="min-h-[70vh] flex items-center justify-center font-pixel text-6xl px-6 text-center">
				No mission scheduled
			</p>
		)

	const started = Date.parse(mission.start) <= now
	const top = Math.max(...mission.leaderboard.map((row) => row.score), 1)

	return (
		<div className="font-print px-5 lg:px-12 pb-12 min-h-[calc(100vh-6rem)] flex flex-col gap-8">
			<header className="flex flex-wrap items-center justify-between gap-4">
				<div>
					<p className="font-pixel text-2xl sm:text-3xl text-[#ffde59]">
						{started ? 'Time left' : 'Starts in'}
						{mission.sample && ' (sample data)'}
					</p>
					<h1 className="font-pixel text-6xl lg:text-8xl leading-none">
						{mission.event}
					</h1>
				</div>
				<button
					type="button"
					onClick={() =>
						document.fullscreenElement
							? document.exitFullscreen()
							: document.documentElement.requestFullscreen?.()
					}
					className="!hidden sm:!inline-flex px px-metal"
				>
					Full screen
				</button>
			</header>

			<div className="hidden md:block">
				<Countdown
					key={String(started)}
					to={started ? mission.end : mission.start}
					onDone={onDone}
					size="projector"
				/>
			</div>
			<div className="md:hidden">
				<Countdown
					key={String(started)}
					to={started ? mission.end : mission.start}
					onDone={onDone}
				/>
			</div>

			{(mission.announcements.length > 0 ||
				mission.leaderboard.length > 0) && (
				<div className="grid gap-6 lg:grid-cols-2 flex-1">
					<section className="plate px-7 py-6 lg:px-10">
						<h2 className="font-pixel text-3xl lg:text-4xl text-[#ffde59]">
							Announcements
						</h2>
						<ul className="mt-5 space-y-5">
							{mission.announcements.map((item, index) => (
								<li
									key={item.time + item.text}
									className={`flex gap-5 text-lg lg:text-2xl ${
										index ? 'text-white/70' : 'font-bold'
									}`}
								>
									<span className="tabular-nums text-[#7ed957]">
										{item.time}
									</span>
									{item.text}
								</li>
							))}
						</ul>
					</section>
					<section className="plate px-7 py-6 lg:px-10">
						<h2 className="font-pixel text-3xl lg:text-4xl text-[#ffde59]">
							Leaderboard
						</h2>
						<ol className="mt-5 space-y-4">
							{[...mission.leaderboard]
								.sort((a, b) => b.score - a.score)
								.map((row, index) => (
									<li key={row.team} className="text-lg lg:text-2xl">
										<div className="flex justify-between gap-4 font-bold">
											<span className="truncate">
												{index + 1}. {row.team}
											</span>
											<span className="tabular-nums">{row.score}</span>
										</div>
										<div className="mt-2 h-4 bg-[#1a251d] overflow-hidden">
											<div
												className="h-full bg-[#7ed957] origin-left transition-transform duration-1000"
												style={{
													transform: `scaleX(${row.score / top})`,
												}}
											/>
										</div>
									</li>
								))}
						</ol>
					</section>
				</div>
			)}
		</div>
	)
}
