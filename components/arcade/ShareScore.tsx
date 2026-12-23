'use client'

import { useState } from 'react'
import { drawSky, shareImage } from '@/lib/shareImage'
import { SITE_URL } from '@/lib/site'

/** Draws a 1080x1920 picture that fits an Instagram story. */
async function storyImage(game: string, score: string) {
	const canvas = document.createElement('canvas')
	canvas.width = 1080
	canvas.height = 1920
	const ctx = canvas.getContext('2d')!
	const retro = getComputedStyle(document.body).getPropertyValue(
		'--font-press-start',
	)
	await document.fonts.load(`60px ${retro}`).catch(() => {})

	drawSky(ctx)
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
	return canvas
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
	const url = `${SITE_URL}/arcade#${gameId}`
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

	const story = async () =>
		shareImage(await storyImage(game, score), 'gdg-arcade.png')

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
