'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'

const TerminalMode = dynamic(() => import('./TerminalMode'), { ssr: false })

export const OPEN_TERMINAL = 'gdg:terminal'

/** Listens for the ` key (or the link in the footer). The terminal loads only when opened. */
export function TerminalHost() {
	const [open, setOpen] = useState(false)

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			const el = e.target as HTMLElement | null
			const typing = el?.closest?.('input, textarea, select, [contenteditable]')
			if (e.key !== '`' || typing || e.ctrlKey || e.metaKey || e.altKey) return
			e.preventDefault()
			setOpen(true)
		}
		const onOpen = () => setOpen(true)
		window.addEventListener('keydown', onKey)
		window.addEventListener(OPEN_TERMINAL, onOpen)
		return () => {
			window.removeEventListener('keydown', onKey)
			window.removeEventListener(OPEN_TERMINAL, onOpen)
		}
	}, [])

	return open ? <TerminalMode onClose={() => setOpen(false)} /> : null
}
