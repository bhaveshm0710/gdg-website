'use client'

import { useState } from 'react'
import {
	notificationsConfigured,
	turnOnNotifications,
	type NotifyResult,
} from '@/lib/notify'
import { SHOW_SAMPLES } from '@/lib/samples'

type State = 'idle' | 'busy' | 'setup' | NotifyResult

const LABELS: Record<State, string> = {
	idle: 'Notify me',
	busy: 'One moment...',
	on: "We'll notify you",
	blocked: 'Notifications are blocked',
	unsupported: 'Not supported here',
	failed: 'Try again',
	setup: 'Needs Firebase keys',
}

/** Phone notification when registration opens. Hidden on the live site until Firebase is set up. */
export function NotifyButton({ className }: { className?: string }) {
	const [state, setState] = useState<State>('idle')
	if (!notificationsConfigured && !SHOW_SAMPLES) return null

	const onClick = async () => {
		if (!notificationsConfigured) return setState('setup')
		setState('busy')
		setState(await turnOnNotifications())
	}

	return (
		<button
			type="button"
			onClick={onClick}
			disabled={state === 'busy' || state === 'on'}
			className={className}
			title="Get a phone notification when registration opens"
		>
			<span aria-live="polite">{LABELS[state]}</span>
		</button>
	)
}
