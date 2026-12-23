'use client'

import { useEffect, useState } from 'react'
import { HuntAgain } from '@/components/HuntAgain'
import { PatchArt, SIGNAL_PATCH } from '@/components/PatchArt'
import { SAMPLE_CODE, patches } from '@/data/patches'
import { SHOW_SAMPLES, withoutHiddenSamples } from '@/lib/samples'
import { useHunter, useSignals } from '@/lib/signals'
import { readStore, writeStore } from '@/lib/store'

const all = withoutHiddenSamples(patches)

const sha256 = async (text: string) =>
	[
		...new Uint8Array(
			await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)),
		),
	]
		.map((byte) => byte.toString(16).padStart(2, '0'))
		.join('')

export function PatchBook() {
	const [owned, setOwned] = useState<string[] | null>(null)
	const [name, setName] = useState('')
	const [message, setMessage] = useState('')
	const signals = useSignals().length
	const hunter = useHunter()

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

				<div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5 border-t-4 border-dotted border-white/25 pt-8">
					<div className="w-36">
						<PatchArt patch={SIGNAL_PATCH} owned={hunter} />
					</div>
					<div className="max-w-md">
						<h2 className="font-pixel text-4xl">
							{hunter ? 'Signal Hunter' : 'A secret patch'}
						</h2>
						<p className="mt-1 leading-relaxed text-white/85">
							{hunter
								? 'You found all five signals. Not many people do.'
								: `This one is not from an event. Five lost signals are hidden on the home page, and you have ${signals}.`}
						</p>
						{hunter && <HuntAgain />}
					</div>
				</div>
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
