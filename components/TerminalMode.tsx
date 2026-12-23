'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { faq, recruitmentSteps } from '@/data/faq'
import { projects } from '@/data/projects'
import { DOMAINS, coreTeam, groupByDomain } from '@/data/team'
import { eventDate, launchesIn, pastEvents, upcomingEvents } from '@/lib/events'
import { lockScroll, unlockScroll } from '@/lib/smoothScroll'

const GAMES: Record<string, string> = {
	math: 'quick-math',
	reaction: 'reaction',
	guess: 'guess-the-tech',
	bug: 'spot-the-bug',
}

const HELP = `Commands
  events      what is coming up and what we have done
  next        the next mission
  team        who runs the chapter
  projects    what we have built
  join        how to get in
  faq         common questions
  play        open the arcade (play math, reaction, guess or bug)
  newsletter  read the latest editions
  verify      check a certificate
  patches     your mission patches
  pass        get your boarding pass
  clear       wipe the screen
  exit        back to the site`

type Reply = { text: string; go?: string; clear?: boolean; exit?: boolean }

function run(line: string): Reply {
	const [command = '', ...rest] = line.trim().toLowerCase().split(/\s+/)
	const upcoming = upcomingEvents()

	switch (command) {
		case '':
			return { text: '' }
		case 'help':
		case '?':
			return { text: HELP }
		case 'next':
		case 'mission':
			return {
				text: upcoming[0]
					? `NEXT MISSION  ${upcoming[0].title}\nLAUNCHES      ${launchesIn(upcoming[0])}, ${eventDate(upcoming[0])}\nLOCATION      ${upcoming[0].location}`
					: 'No mission on the calendar yet. Stay tuned.',
			}
		case 'events':
		case 'ls': {
			const row = (e: (typeof upcoming)[number]) =>
				`  ${eventDate(e).padEnd(18)}${e.title}`
			return {
				text: `UPCOMING\n${upcoming.map(row).join('\n') || '  nothing announced yet'}\n\nPAST\n${pastEvents().map(row).join('\n')}`,
			}
		}
		case 'team':
			return {
				text: `CORE TEAM ${coreTeam.term}\n${groupByDomain(coreTeam.members)
					.map(
						(g) =>
							`\n${DOMAINS[g.domain]}\n${g.members.map((m) => `  ${m.name.padEnd(22)}${m.role}`).join('\n')}`,
					)
					.join('\n')}`,
			}
		case 'projects':
			return {
				text: projects
					.map((p) => `${p.name}\n  ${p.description}\n  ${p.github}`)
					.join('\n\n'),
			}
		case 'join':
			return {
				text: `${recruitmentSteps.map((s, i) => `${i + 1}. ${s.title}\n   ${s.text}`).join('\n')}\n\nOpening the Join page...`,
				go: '/join',
			}
		case 'faq':
			return {
				text: faq.map((f) => `> ${f.question}\n  ${f.answer}`).join('\n\n'),
			}
		case 'play':
		case 'arcade': {
			const game = GAMES[rest[0]]
			return {
				text: 'INSERT COIN...',
				go: game ? `/arcade#${game}` : '/arcade',
			}
		}
		case 'newsletter':
			return { text: 'Opening the newsletter...', go: '/newsletter' }
		case 'verify':
			return { text: 'Opening certificate check...', go: '/verify' }
		case 'pass':
			return { text: 'Printing your boarding pass...', go: '/boarding-pass' }
		case 'patches':
			return { text: 'Opening your patches...', go: '/patches' }
		case 'home':
		case 'cd':
			return { text: 'Heading home...', go: '/' }
		case 'whoami':
			return { text: 'A developer with good taste in keyboard shortcuts.' }
		case 'sudo':
			return { text: 'Nice try. This incident will be reported to the organizers.' }
		case 'clear':
		case 'cls':
			return { text: '', clear: true }
		case 'exit':
		case 'quit':
			return { text: '', exit: true }
		default:
			return { text: `Unknown command: ${command}\nType help to see what works.` }
	}
}

const BANNER = 'GDG VIT PUNE MISSION TERMINAL\nType help and press Enter.'

export default function TerminalMode({ onClose }: { onClose: () => void }) {
	const router = useRouter()
	const [lines, setLines] = useState<{ command?: string; text: string }[]>([
		{ text: BANNER },
	])
	const [value, setValue] = useState('')
	const history = useRef<string[]>([])
	const historyAt = useRef(0)
	const inputRef = useRef<HTMLInputElement>(null)
	const screenRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		const before = document.activeElement as HTMLElement | null
		lockScroll()
		inputRef.current?.focus()
		const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
		window.addEventListener('keydown', onKey)
		return () => {
			unlockScroll()
			window.removeEventListener('keydown', onKey)
			before?.focus?.({ preventScroll: true })
		}
	}, [onClose])

	useEffect(() => {
		screenRef.current?.scrollTo({ top: screenRef.current.scrollHeight })
	}, [lines])

	const submit = (e: React.FormEvent) => {
		e.preventDefault()
		const reply = run(value)
		if (value.trim()) history.current.push(value)
		historyAt.current = history.current.length
		setValue('')
		if (reply.exit) return onClose()
		setLines((old) =>
			reply.clear
				? [{ text: BANNER }]
				: [...old, { command: value, text: reply.text }],
		)
		if (reply.go) {
			const target = reply.go
			setTimeout(() => {
				onClose()
				router.push(target)
			}, 700)
		}
	}

	const recall = (e: React.KeyboardEvent) => {
		if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
		e.preventDefault()
		const step = e.key === 'ArrowUp' ? -1 : 1
		historyAt.current = Math.min(
			Math.max(historyAt.current + step, 0),
			history.current.length,
		)
		setValue(history.current[historyAt.current] ?? '')
	}

	return (
		<div
			role="dialog"
			aria-modal="true"
			aria-label="Terminal"
			className="terminal-crt fixed inset-0 z-[100] bg-[#030803] text-[#a9c7a9] font-mono text-sm sm:text-base"
			onClick={() => {
				// clicking anywhere types, but selecting text to copy still works
				if (!window.getSelection()?.toString()) inputRef.current?.focus()
			}}
		>
			<button
				type="button"
				onClick={onClose}
				className="font-cockpit absolute top-4 right-4 z-10 border-2 border-[#a9c7a9] bg-[#030803] px-3 py-2 text-[8px] hover:bg-[#a9c7a9] hover:text-black"
			>
				[ EXIT ]
			</button>
			<div
				ref={screenRef}
				data-lenis-prevent
				className="h-full overflow-y-auto p-5 pt-16 sm:p-10"
			>
				<div aria-live="polite">
					{lines.map((line, index) => (
						<div key={index} className="mb-4">
							{line.command !== undefined && (
								<p className="text-white">
									<span className="text-[#a9c7a9]">{'> '}</span>
									{line.command}
								</p>
							)}
							{line.text && (
								<pre className="whitespace-pre-wrap break-words font-mono leading-relaxed">
									{line.text}
								</pre>
							)}
						</div>
					))}
				</div>
				<form onSubmit={submit} className="flex items-center gap-2 pb-10">
					<span aria-hidden="true">{'>'}</span>
					<input
						ref={inputRef}
						value={value}
						onChange={(e) => setValue(e.target.value)}
						onKeyDown={recall}
						aria-label="Command"
						autoComplete="off"
						autoCapitalize="off"
						autoCorrect="off"
						spellCheck={false}
						className="flex-1 min-w-0 bg-transparent text-base text-white outline-none caret-[#a9c7a9]"
					/>
				</form>
			</div>
		</div>
	)
}
