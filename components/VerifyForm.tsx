'use client'

import { useState } from 'react'
import { Monitor, Paper } from '@/components/pixel'
import { SHOW_SAMPLES } from '@/lib/samples'
import type { Certificate } from '@/data/certificates'

type Result =
	| { state: 'idle' | 'checking' | 'error' }
	| { state: 'missing'; id: string }
	| { state: 'found'; certificate: Certificate }

export function VerifyForm() {
	const [id, setId] = useState('')
	const [result, setResult] = useState<Result>({ state: 'idle' })

	const check = async (value: string) => {
		if (!value.trim()) return
		setResult({ state: 'checking' })
		try {
			const response = await fetch(
				`/api/certificate?id=${encodeURIComponent(value)}`,
			)
			if (response.ok)
				setResult({
					state: 'found',
					certificate: await response.json(),
				})
			else if (response.status === 404)
				setResult({ state: 'missing', id: value })
			else setResult({ state: 'error' })
		} catch {
			setResult({ state: 'error' })
		}
	}

	return (
		<Monitor className="min-h-[420px] p-5 sm:p-9 font-mono">
			<form
				onSubmit={(e) => {
					e.preventDefault()
					check(id)
				}}
			>
				<label htmlFor="certificate-id" className="text-lg">
					Type the ID from the bottom of the certificate:
				</label>
				<div className="mt-4 flex flex-col gap-5 sm:flex-row">
					<div className="flex min-w-0 flex-1 items-center gap-3 border-b-4 border-[#98ac97] text-xl">
						<span aria-hidden="true">&gt;</span>
						<input
							id="certificate-id"
							value={id}
							onChange={(e) => setId(e.target.value)}
							autoComplete="off"
							autoCapitalize="characters"
							spellCheck={false}
							className="min-w-0 flex-1 bg-transparent py-3 text-white caret-[#ffde59] outline-none"
						/>
					</div>
					<button
						type="submit"
						disabled={result.state === 'checking'}
						className="px px-green"
					>
						{result.state === 'checking' ? 'Checking...' : 'Check it'}
					</button>
				</div>
			</form>
			{SHOW_SAMPLES && (
				<button
					type="button"
					onClick={() => {
						setId('GDGVIT-SAMPLE-0001')
						check('GDGVIT-SAMPLE-0001')
					}}
					className="mt-3 text-sm text-[#ffde59] underline underline-offset-4"
				>
					Try the sample ID
				</button>
			)}

			<div aria-live="polite" className="mt-10">
				{result.state === 'found' && (
					<div className="relative z-10"><Paper className="relative p-6 sm:p-8">
						<p>This certificate was given to</p>
						<p className="font-pixel mt-1 text-5xl leading-none">
							{result.certificate.name}
						</p>
						<p className="mt-4">
							{result.certificate.role}, {result.certificate.event},{' '}
							{new Intl.DateTimeFormat('en-IN', {
								dateStyle: 'long',
							}).format(new Date(result.certificate.date))}
						</p>
						<p className="mt-1 font-mono text-sm text-black/70">
							{result.certificate.id}
						</p>
						<p className="font-pixel mt-6 inline-block -rotate-3 border-4 border-[#1f7a35] px-4 py-1 text-3xl text-[#1f7a35] sm:absolute sm:bottom-6 sm:right-8 sm:mt-0 sm:-rotate-6">
							Genuine certificate
						</p>
					</Paper></div>
				)}
				{result.state === 'missing' && (
					<div className="text-lg leading-relaxed">
						<p className="text-[#ff8a92]">No certificate with this ID.</p>
						<p className="mt-2 break-words">
							We looked for &ldquo;{result.id}&rdquo;. Check it for typing
							mistakes, or write to{' '}
							<a
								href="mailto:gdg@vit.edu"
								className="text-white underline underline-offset-4"
							>
								gdg@vit.edu
							</a>
							.
						</p>
					</div>
				)}
				{result.state === 'error' && (
					<p>We could not check that right now. Try again in a minute.</p>
				)}
			</div>
		</Monitor>
	)
}
