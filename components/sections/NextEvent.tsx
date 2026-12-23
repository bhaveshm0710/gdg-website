/* eslint-disable @next/next/no-img-element */
'use client'

import { useCallback, useState } from 'react'
import Link from 'next/link'
import { Countdown } from '@/components/Countdown'
import { NotifyButton } from '@/components/NotifyButton'
import { eventDate, eventTime, googleCalendarUrl, nextSmallEvent } from '@/lib/events'
import { ctfAhead } from '@/lib/ctf'

/** The next event with a live countdown, above the events wheel. */
export function NextEvent() {
	const [event, setEvent] = useState(() => nextSmallEvent())
	const [started, setStarted] = useState(false)
	const onStart = useCallback(() => {
		setStarted(true)
		setEvent(nextSmallEvent())
	}, [])

	// the CTF poster right above already says what is next
	if (!event && ctfAhead()) return null

	return (
		<section
			aria-label="Next event"
			className="relative z-10 px-4 pt-32 pb-8 lg:pb-0"
		>
			<div className="max-w-6xl mx-auto plate font-print grid lg:grid-cols-[1fr_400px]">
				<div className="p-6 sm:p-10">
					<p className="font-pixel text-2xl text-[#ffde59]">
						Next event
						{event?.sample && ' (sample)'}
					</p>

					{event ? (
						<>
							<h2 className="font-pixel text-6xl md:text-8xl leading-none mt-1 mb-4">
								{event.title}
							</h2>
							<p className="text-white/80 leading-relaxed max-w-xl mb-5">
								{event.description}
							</p>
							<ul className="flex flex-wrap gap-x-6 gap-y-2 font-bold mb-7">
								<li>
									{eventDate(event)}
								</li>
								<li>
									{eventTime(event)}
								</li>
								<li>
									{event.location}
								</li>
							</ul>

							{started ? (
								<p className="font-pixel text-5xl text-[#7ed957]">
									Happening now
								</p>
							) : (
								<Countdown to={event.start} onDone={onStart} />
							)}

							<div className="flex flex-wrap gap-3 mt-7">
								{event.registrationLink && (
									<a
										href={event.registrationLink}
										target="_blank"
										rel="noopener noreferrer"
										className="px"
									>
										Register
									</a>
								)}
								<a
									href={googleCalendarUrl(event)}
									target="_blank"
									rel="noopener noreferrer"
									className="px px-white"
								>
									Add to Google Calendar
								</a>
								<NotifyButton
									className="px px-metal"
								/>
							</div>
						</>
					) : (
						<>
							<h2 className="font-pixel text-5xl md:text-7xl leading-none text-balance mt-1 mb-4">
								We are planning the next one
							</h2>
							<p className="text-white/80 leading-relaxed max-w-xl mb-7">
								The date goes up here first. Until then, get it in
								the newsletter, or look back at what we have done
								below.
							</p>
							<div className="flex flex-wrap gap-3">
								<Link
									href="/newsletter"
									className="px"
								>
									Get the newsletter
								</Link>
								<NotifyButton
									className="px px-metal"
								/>
							</div>
						</>
					)}
				</div>

				{event && (
					<div className="relative hidden lg:block m-8 ml-0 border-[6px] border-[#080d0a]">
						<img
							src={event.image}
							alt=""
							className="absolute inset-0 w-full h-full object-cover"
							style={{ filter: 'grayscale(100%) contrast(1.1)' }}
						/>
					</div>
				)}
			</div>
		</section>
	)
}
