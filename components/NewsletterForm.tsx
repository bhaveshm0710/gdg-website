'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Paper } from '@/components/pixel'

export function NewsletterForm({
	onHoverChange,
}: {
	onHoverChange?: (isHovered: boolean) => void
}) {
	const [email, setEmail] = useState('')
	const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')
	const [error, setError] = useState('')

	const subscribe = async (e: React.FormEvent) => {
		e.preventDefault()
		setState('sending')
		setError('')
		try {
			const response = await fetch('/api/newsletter', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email }),
			})
			const data = await response.json()
			if (data.success) return setState('done')
			setError(data.error || 'That did not work. Please try again.')
		} catch (err) {
			console.error('Subscription error:', err)
			setError('We could not reach the server. Please try again.')
		}
		setState('idle')
	}

	return (
		<div id="newsletter" className="relative">
			{state === 'done' && (
				<Image
					src="/ship.png"
					alt=""
					width={110}
					height={110}
					className="ship-by absolute -top-24 left-0"
					style={{ imageRendering: 'pixelated' }}
				/>
			)}
			<Paper className="p-6 sm:p-10">
				<h2 className="font-pixel text-4xl sm:text-5xl">Get it by email</h2>
				{state === 'done' ? (
					<p aria-live="polite" className="mt-4 text-lg">
						You are on the list. The next issue goes to <b>{email}</b>.
					</p>
				) : (
					<form onSubmit={subscribe}>
						<div className="mt-5 flex flex-col sm:flex-row gap-4">
							<label htmlFor="email" className="sr-only">
								Email address
							</label>
							<input
								type="email"
								id="email"
								required
								value={email}
								disabled={state === 'sending'}
								onChange={(e) => setEmail(e.target.value)}
								placeholder="you@vit.edu"
								className="min-w-0 flex-1 border-4 border-black bg-white px-4 py-3 text-lg outline-none focus:bg-[#fff8d6]"
							/>
							<button
								type="submit"
								disabled={state === 'sending'}
								className="px px-green"
								onPointerEnter={() => onHoverChange?.(true)}
								onPointerLeave={() => onHoverChange?.(false)}
							>
								{state === 'sending' ? 'Sending...' : 'Subscribe'}
							</button>
						</div>
						<p aria-live="polite" className="mt-4 text-sm">
							{error ? (
								<b className="text-[#b3101f]">{error}</b>
							) : (
								'We only use your address for the newsletter.'
							)}
						</p>
					</form>
				)}
			</Paper>
		</div>
	)
}
