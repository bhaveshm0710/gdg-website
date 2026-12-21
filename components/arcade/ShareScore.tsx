'use client'

import { useState } from 'react'

/** Draws a 1080x1920 picture that fits an Instagram story. */
async function storyImage(game: string, score: string): Promise<File> {
	const canvas = document.createElement('canvas')
	canvas.width = 1080
	canvas.height = 1920
	const ctx = canvas.getContext('2d')!
	const retro = getComputedStyle(document.body).getPropertyValue(
		'--font-press-start',
	)
	await document.fonts.load(`60px ${retro}`).catch(() => {})

	ctx.fillStyle = '#000'
	ctx.fillRect(0, 0, 1080, 1920)
	for (let i = 0; i < 260; i++) {
		ctx.globalAlpha = 0.2 + Math.random() * 0.8
		ctx.fillStyle = ['#fff', '#fff', '#a9c7ff', '#ffe6a9'][i % 4]
		const size = Math.random() < 0.85 ? 4 : 8
		ctx.fillRect(Math.random() * 1080, Math.random() * 1920, size, size)
	}
	ctx.globalAlpha = 1
	ctx.textAlign = 'center'

	const line = (text: string, y: number, size: number, color: string) => {
		let fitted = size
		do ctx.font = `${fitted}px ${retro}, monospace`
		while (ctx.measureText(text).width > 940 && (fitted -= 2) > 20)
		ctx.fillStyle = color
		ctx.fillText(text, 540, y)
	}
	line('GDG ARCADE', 420, 60, '#a9c7a9')
	line(game.toUpperCase(), 760, 52, '#fff')
	line(score, 980, 130, '#F9AB00')
	line('CAN YOU BEAT IT?', 1200, 44, '#fff')
	line('gdgvitpune.com/arcade', 1560, 40, '#a9c7a9')

	const blob = await new Promise<Blob>((resolve) =>
		canvas.toBlob((result) => resolve(result!), 'image/png'),
	)
	return new File([blob], 'gdg-arcade.png', { type: 'image/png' })
}

export function ShareScore({
	game,
	gameId,
	score,
	line,
}: {
	game: string
	gameId: string
	score: string
	line: string
}) {
	const [copied, setCopied] = useState(false)
	const url = `https://gdgvitpune.com/arcade#${gameId}`
	const text = `${line} in the GDG VIT Pune Arcade. Can you beat it?`

	const share = async () => {
		try {
			if (navigator.share) return await navigator.share({ text, url })
			await navigator.clipboard.writeText(`${text} ${url}`)
			setCopied(true)
			setTimeout(() => setCopied(false), 2500)
		} catch {
			// closed the share sheet
		}
	}

	const story = async () => {
		const file = await storyImage(game, score)
		try {
			if (navigator.canShare?.({ files: [file] }))
				return await navigator.share({ files: [file] })
		} catch {
			return
		}
		const link = document.createElement('a')
		link.href = URL.createObjectURL(file)
		link.download = file.name
		link.click()
		setTimeout(() => URL.revokeObjectURL(link.href), 5000)
	}

	const secondary =
		'px px-metal'

	return (
		<div className="flex flex-wrap justify-center gap-3">
			<button
				type="button"
				onClick={share}
				className="px px-green"
			>
				<span aria-live="polite">{copied ? 'Copied!' : 'Share my score'}</span>
			</button>
			<a
				href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
				target="_blank"
				rel="noopener noreferrer"
				className={secondary}
			>
				WhatsApp
			</a>
			<button type="button" onClick={story} className={secondary}>
				Instagram story
			</button>
		</div>
	)
}
