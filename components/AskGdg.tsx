'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { useHideOnScroll } from '@/lib/useHideOnScroll'

// the chat itself is only downloaded when somebody opens it
const AskGdgChat = dynamic(() => import('./AskGdgChat'), { ssr: false })

/** `inHeader`: on phones it sits at the top of the page, so it never covers text. */
export function AskGdg({ inHeader = false }: { inHeader?: boolean }) {
	const [open, setOpen] = useState(false)
	const hidden = useHideOnScroll()

	return (
		<div className={`${
				inHeader
					? 'absolute top-5 right-4 sm:fixed sm:top-auto sm:right-auto sm:bottom-5 sm:left-5'
					: 'fixed bottom-5 left-5'
			} z-[60] transition-transform duration-300 ${
				hidden && !open ? (inHeader ? 'sm:translate-y-24' : 'translate-y-24') : ''
			}`}>
			{open && <AskGdgChat below={inHeader} onClose={() => setOpen(false)} />}
			<button
				type="button"
				onClick={() => setOpen(!open)}
				aria-expanded={open}
				aria-label={open ? 'Close Ask GDG' : 'Ask GDG a question'}
				title="Ask GDG"
				className="px px-metal !px-3"
			>
				{open ? 'Close' : 'Ask us'}
			</button>
		</div>
	)
}
