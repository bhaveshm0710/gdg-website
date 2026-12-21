'use client'

import { useEffect, useState } from 'react'
import { SAMPLE_CODE, patches, type Patch } from '@/data/patches'
import { SHOW_SAMPLES, withoutHiddenSamples } from '@/lib/samples'
import { readStore, writeStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const all = withoutHiddenSamples(patches)

const sha256 = async (text: string) =>
	[
		...new Uint8Array(
			await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)),
		),
	]
		.map((byte) => byte.toString(16).padStart(2, '0'))
		.join('')

function PatchArt({ patch, owned }: { patch: Patch; owned: boolean }) {
	const color = owned ? patch.color : '#6b7280'
	return (
		<svg
			viewBox="0 0 200 200"
			role="img"
			aria-label={`${patch.event} patch${owned ? '' : ', not collected yet'}`}
			className={cn('w-full max-w-[180px]', !owned && 'opacity-40')}
		>
			<circle cx="100" cy="100" r="96" fill="#05070f" />
			<circle
				cx="100"
				cy="100"
				r="90"
				fill="none"
				stroke={color}
				strokeWidth="7"
				strokeDasharray="7 3"
			/>
			<circle cx="100" cy="100" r="80" fill="none" stroke={color} strokeWidth="1.5" />
			{[
				[52, 56, 2.2],
				[146, 48, 1.8],
				[158, 122, 2.2],
				[44, 128, 1.6],
				[120, 36, 1.4],
				[78, 160, 1.8],
			].map(([x, y, r]) => (
				<circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" opacity=".85" />
			))}
			<circle cx="100" cy="92" r="33" fill={color} />
			<ellipse
				cx="100"
				cy="92"
				rx="60"
				ry="13"
				fill="none"
				stroke="#fff"
				strokeWidth="3"
				transform="rotate(-16 100 92)"
			/>
			<path d="M67 92a33 33 0 0 1 66 0z" fill={color} />
			<text
				x="100"
				y="154"
				textAnchor="middle"
				fill="#fff"
				fontSize="21"
				fontWeight="800"
				letterSpacing="2"
			>
				{patch.short}
			</text>
		</svg>
	)
}

export function PatchBook() {
	const [owned, setOwned] = useState<string[] | null>(null)
	const [name, setName] = useState('')
	const [message, setMessage] = useState('')

	useEffect(() => {
		// Runs on load and whenever a scanned link changes the address
		const claim = async () => {
			let saved = readStore<string[]>('patches', [])
			const code = decodeURIComponent(location.hash).match(/^#claim-(.+)$/)?.[1]
			if (code) {
				const hash = await sha256(code)
				const patch = all.find((item) => item.codeHash === hash)
				if (!patch) setMessage('This patch code is not valid.')
				else if (saved.includes(patch.id))
					setMessage(`You already have the ${patch.event} patch.`)
				else {
					saved = [...saved, patch.id]
					writeStore('patches', saved)
					setMessage(`${patch.event} patch collected!`)
				}
				// so the secret code is not shared with a screenshot or a copied link
				history.replaceState(null, '', location.pathname)
			}
			setOwned(saved)
			setName(readStore('patch-name', ''))
		}
		claim()
		window.addEventListener('hashchange', claim)
		return () => window.removeEventListener('hashchange', claim)
	}, [])

	const count = all.filter((patch) => owned?.includes(patch.id)).length

	return (
		<div className="max-w-5xl mx-auto px-4 pb-32 font-print">
			<div className="plate px-6 py-8 sm:px-10">
				<div className="flex flex-wrap items-end justify-between gap-6">
					<div>
						<label
							htmlFor="patch-name"
							className="font-pixel text-2xl text-white/85"
						>
							This collection belongs to
						</label>
						<input
							id="patch-name"
							value={name}
							maxLength={30}
							placeholder="Your name"
							onChange={(e) => {
								setName(e.target.value)
								writeStore('patch-name', e.target.value)
							}}
							className="block mt-1 w-full max-w-xs bg-transparent border-b-4 border-dotted border-white/40 focus:border-white outline-none font-pixel text-4xl placeholder:text-white/50 pb-1"
						/>
					</div>
					{all.length > 0 && (
						<p className="text-white/80">
							<span className="font-pixel text-5xl">{count}</span> of{' '}
							{all.length} collected
						</p>
					)}
				</div>

				<p aria-live="polite" className="min-h-6 mt-6 font-bold text-[#ffde59]">
					{message}
				</p>

				{all.length > 0 ? (
					<ul className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-8">
						{all.map((patch) => (
							<li
								key={patch.id}
								className="flex flex-col items-center text-center"
							>
								<PatchArt
									patch={patch}
									owned={Boolean(owned?.includes(patch.id))}
								/>
								<p className="mt-3 font-bold">{patch.event}</p>
								<p className="text-sm text-white/80">
									{new Intl.DateTimeFormat('en-IN', {
										dateStyle: 'medium',
									}).format(new Date(patch.date))}
								</p>
							</li>
						))}
					</ul>
				) : (
					<p className="mt-4 text-white/80">
						The first patch comes with our next event. Look for the QR code
						at the venue.
					</p>
				)}
			</div>
			<p className="mt-6 text-sm text-white/80">
				Patches are saved in this browser, on this device.
			</p>
			{SHOW_SAMPLES && (
				<p className="mt-3">
					<a
						href={`#claim-${SAMPLE_CODE}`}
						className="text-sm text-[#F9AB00] underline underline-offset-4"
					>
						Try it: scan the sample patch
					</a>
				</p>
			)}
		</div>
	)
}
