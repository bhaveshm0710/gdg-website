'use client'

import { useRef } from 'react'
import { ASTRONAUT } from '@/components/Astronaut'
import { Monitor } from '@/components/pixel'
import { Pixels } from '@/components/PixelArt'
import { ctf } from '@/data/ctf'
import { useOnScreen } from '@/lib/useOnScreen'

const WIDTH = 160
const HEIGHT = 96

/** A planet that is one big circuit board. */
const PLANET = (() => {
	const rows = 26
	const top = (x: number) => Math.round((((x - 80) / 80) ** 2) * 17)
	const cells: string[][] = Array.from({ length: rows }, (_, y) =>
		Array.from({ length: WIDTH }, (_, x) => {
			const depth = y - top(x)
			if (depth < 0) return '.'
			if (depth === 0) return 'g'
			if (depth < 3) return 'h'
			return depth < 6 && (x + y) % 2 ? 'h' : 'n'
		}),
	)
	// the lines on the board: start, then how far right, down, right
	for (const [x, y, right, down, more] of [
		[6, 21, 14, 3, 10],
		[24, 13, 18, 5, 12],
		[52, 9, 10, 8, 16],
		[70, 13, 22, 4, 8],
		[96, 8, 12, 9, 14],
		[118, 12, 10, 6, 14],
		[40, 21, 30, 2, 20],
		[104, 22, 34, 1, 12],
	]) {
		const put = (px: number, py: number, letter: string) => {
			if (cells[py]?.[px] === 'n' || cells[py]?.[px] === 'h') cells[py][px] = letter
		}
		for (let i = 0; i <= right; i++) put(x + i, y, 'j')
		for (let i = 0; i <= down; i++) put(x + right, y + i, 'j')
		for (let i = 0; i <= more; i++) put(x + right + i, y + down, 'j')
		for (const [px, py] of [[x, y], [x + right + more, y + down]])
			for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) put(px + dx, py + dy, 'g')
	}
	return cells.map((row) => row.join(''))
})()

const LETTERS = [
	['..xx', '.xx.', '.xx.', 'xx..', '.xx.', '.xx.', '..xx'],
	['.xxxx', 'xx...', 'xx...', 'xx...', 'xx...', 'xx...', '.xxxx'],
	['xxxxxx', '..xx..', '..xx..', '..xx..', '..xx..', '..xx..', '..xx..'],
	['xxxxx', 'xx...', 'xx...', 'xxxx.', 'xx...', 'xx...', 'xx...'],
	['xx..', '.xx.', '.xx.', '..xx', '.xx.', '.xx.', 'xx..'],
]

const FLAG_WIDTH = 66
const FLAG_HEIGHT = 34
const WAVE = 3
const FRAMES = 6

/** The flag, once for every step of the wave: each column moves up and down a little later. */
const FLAG = (() => {
	const cloth = Array.from({ length: FLAG_HEIGHT }, () => Array(FLAG_WIDTH).fill('a'))
	let at = 5
	for (const letter of LETTERS) {
		letter.forEach((row, y) =>
			[...row].forEach((pixel, x) => {
				if (pixel !== 'x') return
				// every pixel of the letter is two high and two wide, except the braces
				for (const dy of [0, 1]) for (const dx of [0, 1]) cloth[10 + y * 2 + dy][at + x * 2 + dx] = 'k'
			}),
		)
		at += letter[0].length * 2 + 2
	}
	return Array.from({ length: FRAMES }, (_, frame) => {
		const rows = Array.from({ length: FLAG_HEIGHT + WAVE * 2 }, () =>
			Array(FLAG_WIDTH).fill('.'),
		)
		for (let x = 0; x < FLAG_WIDTH; x++) {
			const angle = (x / FLAG_WIDTH) * 7.5 - (frame / FRAMES) * Math.PI * 2
			const lift = Math.round(Math.min(WAVE, x / 9) * Math.sin(angle))
			const light = Math.cos(angle) * Math.min(1, x / 14)
			for (let y = 0; y < FLAG_HEIGHT; y++) {
				const pixel = cloth[y][x]
				rows[y + WAVE + lift][x] =
					pixel === 'k' ? 'k' : light < -0.55 ? 'e' : light > 0.8 ? 'c' : 'a'
			}
		}
		return rows.map((row) => row.join(''))
	})
})()

const RIVAL = ASTRONAUT.map((row) =>
	row.replace(/[a-z]/g, (pixel) => ({ w: 'h', s: 'n', k: 'k', b: 'g' })[pixel] ?? 'h'),
)

// 0 and 1, always in the same order, so the server and the browser draw the same rain
const RAIN = Array.from({ length: 13 }, (_, column) => ({
	bits: Array.from({ length: 16 }, (_, i) => ((column * 7 + i * i + (i >> 1)) % 3 ? 1 : 0)).join('\n'),
	seconds: 7 + ((column * 5) % 8),
}))

/** The cockpit screen with the flag on it: the picture of the CTF poster. */
export function CtfScene() {
	const ref = useRef<HTMLDivElement>(null)
	const live = useOnScreen(ref)

	return (
		<div ref={ref} data-live={live} className="ctf-scene">
			<Monitor className="overflow-hidden">
				<div aria-hidden="true" className="absolute inset-0 flex justify-between px-3">
					{RAIN.map(({ bits, seconds }, index) => (
						<div
							key={index}
							className="ctf-rain font-cockpit"
							style={{ animationDuration: `${seconds}s` }}
						>
							{`${bits}\n${bits}\n`}
						</div>
					))}
				</div>

				<p className="font-cockpit relative px-4 pt-5 text-[8px] leading-loose sm:px-6 sm:text-[10px]">
					ROOT@GDG-SHIP:~$ FIND FLAG
				</p>

				<svg
					role="img"
					aria-label="Two astronauts race to a flag on a planet made of circuits"
					viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
					shapeRendering="crispEdges"
					className="relative block w-full"
				>
					<g transform={`translate(0 ${HEIGHT - PLANET.length})`}>
						<Pixels rows={PLANET} />
					</g>
					{/* the pole */}
					<path fill="#8d929d" d="M52 6h2v66h-2z" />
					<path fill="#e4e6eb" d="M51 4h4v3h-4z" />
					<svg x="54" y="5" width={FLAG_WIDTH} height={FLAG_HEIGHT + WAVE * 2} overflow="hidden">
						<g className="ctf-flag">
							{FLAG.map((rows, frame) => (
								<g key={frame} transform={`translate(${frame * FLAG_WIDTH} 0)`}>
									<Pixels rows={rows} />
								</g>
							))}
						</g>
					</svg>
					<g transform="translate(22 52)">
						<g className="ctf-jump">
							<Pixels rows={ASTRONAUT} />
						</g>
					</g>
					<g transform="translate(112 56)">
						<g className="ctf-jump ctf-late">
							<Pixels rows={RIVAL} />
						</g>
					</g>
				</svg>

				<p className="font-cockpit relative border-t-4 border-[#080d0a] bg-[#101a13] px-4 py-4 text-[8px] leading-loose sm:px-6 sm:text-[10px]">
					&gt; ROUND 1: {ctf.rounds[0].dates.toUpperCase()}
					<span className="ctf-cursor" />
				</p>
			</Monitor>
		</div>
	)
}
