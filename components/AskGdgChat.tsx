'use client'

import { useEffect, useRef, useState } from 'react'

type Message = { from: 'you' | 'gdg'; text: string }

const SUGGESTIONS = [
	'When is the next event?',
	'How do I join?',
	'What was Hack-O-Verse?',
]

export default function AskGdgChat({
	onClose,
	below,
}: {
	onClose: () => void
	below: boolean
}) {
	const [messages, setMessages] = useState<Message[]>([
		{
			from: 'gdg',
			text: 'Hi! Ask me about our events, the team or how to join.',
		},
	])
	const [question, setQuestion] = useState('')
	const [busy, setBusy] = useState(false)
	const inputRef = useRef<HTMLInputElement>(null)
	const listRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		inputRef.current?.focus({ preventScroll: true })
		const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
		window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	}, [onClose])

	useEffect(() => {
		listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
	}, [messages, busy])

	const ask = async (text: string) => {
		if (!text.trim() || busy) return
		setQuestion('')
		setBusy(true)
		setMessages((list) => [...list, { from: 'you', text }])
		let answer = 'I could not connect. Please try again.'
		try {
			const response = await fetch('/api/ask', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ question: text }),
			})
			const data = await response.json()
			answer = data.answer ?? data.error ?? answer
		} catch {
			// the default answer says it
		}
		setMessages((list) => [...list, { from: 'gdg', text: answer }])
		setBusy(false)
	}

	return (
		<div
			role="dialog"
			aria-label="Ask GDG"
			data-lenis-prevent
			className={`absolute ${
				below ? 'top-16 right-0 sm:top-auto sm:right-auto sm:bottom-16 sm:left-0' : 'bottom-16 left-0'
			} w-[min(360px,calc(100vw-40px))] !absolute plate`}
		>
			<p className="px-6 pt-4 pb-2 font-pixel text-3xl">
				Ask GDG
			</p>
			<div
				ref={listRef}
				aria-live="polite"
				className="font-print mx-5 h-72 overflow-y-auto border-4 border-[#080d0a] bg-[#101a13] p-4 space-y-3 text-sm leading-relaxed"
			>
				{messages.map((message, index) => (
					<p
						key={index}
						className={`w-fit max-w-[90%] px-3 py-2 break-words ${
							message.from === 'you'
								? 'ml-auto bg-[#ffde59] text-black'
								: 'bg-[#283438] text-white'
						}`}
					>
						{message.text}
					</p>
				))}
				{busy && <p className="text-white/60 ">Thinking...</p>}
				{messages.length === 1 && (
					<div className="flex flex-wrap gap-2 pt-1">
						{SUGGESTIONS.map((text) => (
							<button
								key={text}
								type="button"
								onClick={() => ask(text)}
								className="border-2 border-[#98ac97] px-3 py-1.5 text-left text-[#cfe3cd] hover:bg-[#98ac97] hover:text-black"
							>
								{text}
							</button>
						))}
					</div>
				)}
			</div>
			<form
				onSubmit={(e) => {
					e.preventDefault()
					ask(question)
				}}
				className="flex items-center gap-3 px-5 pt-4 pb-5"
			>
				<input
					ref={inputRef}
					value={question}
					maxLength={300}
					onChange={(e) => setQuestion(e.target.value)}
					aria-label="Your question"
					placeholder="Type a question"
					className="flex-1 min-w-0 border-4 border-[#080d0a] bg-white px-3 py-2 text-base text-black placeholder:text-black/60 outline-none"
				/>
				<button
					type="submit"
					disabled={busy || !question.trim()}
					className="px px-green !px-3"
				>
					Ask
				</button>
			</form>
		</div>
	)
}
