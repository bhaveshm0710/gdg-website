import { CTF_ID, events, type Event } from '@/data/events'
import { withoutHiddenSamples } from '@/lib/samples'
import { SITE_URL } from '@/lib/site'

const visible = withoutHiddenSamples(events)

export const isPast = (event: Event, now = Date.now()) =>
	Date.parse(event.end) < now

/** Upcoming events, soonest first. */
export const upcomingEvents = (now = Date.now()) =>
	visible
		.filter((event) => !isPast(event, now))
		.sort((a, b) => Date.parse(a.start) - Date.parse(b.start))

/** The next event besides the CTF, which has its own poster on the home page. */
export const nextSmallEvent = (now = Date.now()) =>
	upcomingEvents(now).find((event) => event.id !== CTF_ID)

/** Past events, most recent first. */
export const pastEvents = (now = Date.now()) =>
	visible
		.filter((event) => isPast(event, now))
		.sort((a, b) => Date.parse(b.start) - Date.parse(a.start))

export const nextEvent = (now = Date.now()): Event | undefined =>
	upcomingEvents(now)[0]

const parts = (iso: string) => {
	const formatted = new Intl.DateTimeFormat('en-US', {
		timeZone: 'Asia/Kolkata',
		month: 'short',
		day: 'numeric',
		year: 'numeric',
	}).formatToParts(new Date(iso))
	const get = (type: string) =>
		formatted.find((part) => part.type === type)?.value ?? ''
	return {
		month: get('month').toUpperCase(),
		day: get('day'),
		year: get('year'),
	}
}

/** 'JAN 19, 2026' or 'APR 12-14, 2024', the way dates always looked on the site. */
export function eventDate(event: Event): string {
	if (event.dateLabel) return event.dateLabel
	const start = parts(event.start)
	const end = parts(event.end)
	if (start.month !== end.month || start.year !== end.year)
		return `${start.month} ${start.day} - ${end.month} ${end.day}, ${end.year}`
	const days = start.day === end.day ? start.day : `${start.day}-${end.day}`
	return `${start.month} ${days}, ${start.year}`
}

/** '10:00 am - 1:00 pm IST' */
export function eventTime(event: Event): string {
	if (event.timeLabel) return event.timeLabel
	const format = new Intl.DateTimeFormat('en-IN', {
		timeZone: 'Asia/Kolkata',
		hour: 'numeric',
		minute: '2-digit',
	})
	return `${format.format(new Date(event.start))} - ${format.format(new Date(event.end))} IST`
}

export function googleCalendarUrl(event: Event): string {
	const stamp = (iso: string) =>
		new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '')
	const params = new URLSearchParams({
		action: 'TEMPLATE',
		text: `${event.title} | GDG VIT Pune`,
		dates: `${stamp(event.start)}/${stamp(event.calendarEnd ?? event.end)}`,
		details: `${event.description}\n\n${new URL(event.detailsLink ?? '/', SITE_URL).href}`,
		location: `${event.location}, Vishwakarma Institute of Technology, Pune`,
		ctz: 'Asia/Kolkata',
	})
	return `https://calendar.google.com/calendar/render?${params}`
}

/** 'TODAY', 'TOMORROW' or 'IN 26 DAYS', counted in calendar days in India. */
export function launchesIn(event: Pick<Event, 'start'>, now = Date.now()): string {
	const day = (ms: number) => Math.floor((ms + 5.5 * 3600_000) / 86_400_000)
	const days = day(Date.parse(event.start)) - day(now)
	if (days <= 0) return 'TODAY'
	if (days === 1) return 'TOMORROW'
	return `IN ${days} DAYS`
}
