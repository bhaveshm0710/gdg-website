'use client'

import { useEffect, useSyncExternalStore } from 'react'

interface InstallPromptEvent extends Event {
	prompt: () => Promise<void>
	userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

// Kept outside React: the browser fires the event once, often before the button exists
let installPrompt: InstallPromptEvent | null = null
const listeners = new Set<() => void>()
const setPrompt = (event: InstallPromptEvent | null) => {
	installPrompt = event
	listeners.forEach((listener) => listener())
}

/** Registers the service worker that makes the site installable. */
export function PwaSetup() {
	useEffect(() => {
		const onPrompt = (event: Event) => {
			event.preventDefault()
			setPrompt(event as InstallPromptEvent)
		}
		const onInstalled = () => setPrompt(null)
		window.addEventListener('beforeinstallprompt', onPrompt)
		window.addEventListener('appinstalled', onInstalled)

		if (
			process.env.NODE_ENV === 'production' &&
			'serviceWorker' in navigator
		)
			navigator.serviceWorker.register('/sw.js').catch(() => {})

		return () => {
			window.removeEventListener('beforeinstallprompt', onPrompt)
			window.removeEventListener('appinstalled', onInstalled)
		}
	}, [])

	return null
}

/** Shows only when the browser says the site can be installed. */
export function InstallButton({ className }: { className?: string }) {
	const prompt = useSyncExternalStore(
		(listener) => {
			listeners.add(listener)
			return () => listeners.delete(listener)
		},
		() => installPrompt,
		() => null,
	)
	if (!prompt) return null

	return (
		<button
			type="button"
			className={className}
			onClick={async () => {
				await prompt.prompt()
				setPrompt(null)
			}}
		>
			Install the app
		</button>
	)
}
