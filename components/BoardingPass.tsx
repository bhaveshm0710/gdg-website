'use client'

import { useEffect, useRef, useState } from 'react'
import { HuntAgain } from '@/components/HuntAgain'
import { eventDate, nextEvent } from '@/lib/events'
import { drawSky, shareImage } from '@/lib/shareImage'
import { useHunter } from '@/lib/signals'
import { readStore, writeStore } from '@/lib/store'

const TILES = ['#4f6dff', '#ff5757', '#ffde59', '#7ed957']

/** The same name always gets the same seat and bar code. */
const numberFor = (name: string) => {
	let hash = 7
	for (const letter of name.trim().toLowerCase())
		hash = (hash * 31 + letter.codePointAt(0)!) % 2147483647
	return hash
}

function draw(
	canvas: HTMLCanvasElement,
	{ name, hunter, ship }: { name: string; hunter: boolean; ship: HTMLImageElement },
) {
	const ctx = canvas.getContext('2d')!
	const style = getComputedStyle(document.body)
	const pixel = style.getPropertyValue('--font-pixel-face')
	const print = style.getPropertyValue('--font-open-sans')
	const seat = numberFor(name)
	const event = nextEvent()

	const text = (
		value: string,
		x: number,
		y: number,
		size: number,
		{ font = pixel, color = '#111', width = 780, align = 'left' as CanvasTextAlign } = {},
	) => {
		ctx.textAlign = align
		ctx.fillStyle = color
		// long names get smaller until they fit
		do ctx.font = `${size}px ${font}, sans-serif`
		while (ctx.measureText(value).width > width && (size -= 4) > 24)
		ctx.fillText(value, x, y)
	}
	const label = (value: string, x: number, y: number) =>
		text(value, x, y, 30, { font: print, color: '#555' })
	const strip = (y: number) => {
		for (let i = 0; i < 15; i++) {
			ctx.fillStyle = TILES[i % 4]
			ctx.fillRect(90 + i * 60, y, 60, 34)
		}
	}

	drawSky(ctx)
	text('I am going to space', 540, 210, 104, { color: '#fff', align: 'center', width: 940 })

	// the ticket: squared paper between two rows of tiles
	ctx.fillStyle = '#fff'
	ctx.fillRect(90, 300, 900, 1290)
	ctx.fillStyle = '#ececec'
	for (let x = 90; x < 990; x += 60) ctx.fillRect(x, 300, 2, 1290)
	for (let y = 300; y < 1590; y += 60) ctx.fillRect(90, y, 900, 2)
	strip(300)
	strip(1556)

	text('Boarding pass', 150, 450, 116)
	text('GDG VIT Pune', 930, 520, 52, { align: 'right', color: '#4f6dff' })

	label('Passenger', 150, 590)
	text(name.trim() || 'Your name', 150, 690, 112)

	label('From', 150, 790)
	text('Earth', 150, 870, 88)
	label('To', 520, 790)
	text('Event Horizon', 520, 870, 88, { width: 420 })

	label('Seat', 150, 970)
	text(`${(seat % 42) + 1}${'ABCDEF'[seat % 6]}`, 150, 1050, 88)
	label('Gate', 390, 970)
	text(`B${(seat % 9) + 1}`, 390, 1050, 88)
	label('Luggage', 580, 970)
	text('1 laptop', 580, 1050, 88, { width: 350 })

	// where the stub tears off
	ctx.fillStyle = '#111'
	for (let x = 132; x < 960; x += 30) ctx.fillRect(x, 1130, 15, 5)
	ctx.fillStyle = '#000'
	for (const x of [90, 960]) ctx.fillRect(x, 1112, 30, 40)

	if (event) {
		label('First stop', 150, 1215)
		text(event.title, 150, 1290, 72, { width: 500 })
		text(eventDate(event), 150, 1350, 46, { font: pixel, color: '#ff5757' })
	} else {
		label('First stop', 150, 1215)
		text('The black hole', 150, 1290, 72, { width: 500 })
	}

	// bar code
	ctx.fillStyle = '#111'
	let bits = seat
	for (let x = 150; x < 640; ) {
		bits = (bits * 48271) % 2147483647
		const bar = 5 + (bits % 3) * 5
		ctx.fillRect(x, 1400, Math.min(bar, 640 - x), 110)
		x += bar + 5 + ((bits >> 4) % 2) * 5
	}

	ctx.imageSmoothingEnabled = false
	ctx.save()
	ctx.translate(805, 1345)
	ctx.rotate(0.3)
	ctx.drawImage(ship, -190, -190, 380, 380)
	ctx.restore()

	if (hunter) {
		ctx.save()
		ctx.translate(690, 1138) // across the tear line, clear of every name
		ctx.rotate(-0.13)
		ctx.strokeStyle = '#d92b3a'
		// two frames, like a rubber stamp and not like a button
		ctx.lineWidth = 9
		ctx.strokeRect(-204, -66, 408, 124)
		ctx.lineWidth = 3
		ctx.strokeRect(-190, -52, 380, 96)
		text('Signal Hunter', 0, 20, 66, { color: '#d92b3a', align: 'center', width: 350 })
		ctx.restore()
	}

	text('Get your own seat', 540, 1720, 66, { color: '#ffde59', align: 'center' })
	text('gdgvitpune.com/boarding-pass', 540, 1790, 50, { color: '#fff', align: 'center' })
}

/** A ticket with your name on it, made in the browser and ready for an Instagram story. */
export function BoardingPass() {
	const canvasRef = useRef<HTMLCanvasElement>(null)
	const [ship, setShip] = useState<HTMLImageElement | null>(null)
	const [name, setName] = useState('')
	const hunter = useHunter()

	// The fonts and the ship have to be there before the first drawing
	useEffect(() => {
		let gone = false
		const style = getComputedStyle(document.body)
		const image = new window.Image()
		image.src = '/ship.png'
		Promise.all([
			image.decode().catch(() => {}),
			...['--font-pixel-face', '--font-open-sans'].map((face) =>
				document.fonts.load(`40px ${style.getPropertyValue(face)}`).catch(() => {}),
			),
		]).then(() => {
			if (gone) return
			setName(readStore('patch-name', ''))
			setShip(image)
		})
		return () => {
			gone = true
		}
	}, [])

	useEffect(() => {
		if (ship) draw(canvasRef.current!, { name, hunter, ship })
	}, [ship, name, hunter])

	return (
		<div className="mx-auto grid max-w-5xl items-center gap-10 px-4 pb-32 md:grid-cols-[1fr_380px] font-print">
			<div className="plate px-6 py-8 sm:px-10">
				<label htmlFor="pass-name" className="font-pixel text-2xl text-white/85">
					Name on the ticket
				</label>
				<input
					id="pass-name"
					value={name}
					maxLength={30}
					autoComplete="off"
					placeholder="Your name"
					onChange={(e) => {
						setName(e.target.value)
						writeStore('patch-name', e.target.value)
					}}
					className="mt-1 block w-full border-b-4 border-dotted border-white/40 bg-transparent pb-1 font-pixel text-4xl outline-none placeholder:text-white/50 focus:border-white"
				/>
				<button
					type="button"
					disabled={!ship || !name.trim()}
					onClick={() => shareImage(canvasRef.current!, 'gdg-boarding-pass.png')}
					className="px !mt-8 !text-3xl"
				>
					Save my pass
				</button>
				<p className="mt-6 leading-relaxed text-white/85">
					It fits an Instagram story. Tag{' '}
					<a href="https://www.instagram.com/gdg.vitpune/" className="font-bold underline">
						@gdg.vitpune
					</a>{' '}
					and we will know who is on board.
				</p>
				<p className="mt-4 leading-relaxed text-white/85">
					{hunter
						? 'You found all five signals, so yours has the Signal Hunter stamp.'
						: 'There is also a stamp for people who find the five lost signals on the home page.'}
				</p>
				{hunter && <HuntAgain />}
				<p className="mt-4 text-sm text-white/80">
					Your name stays in this browser. We never receive it.
				</p>
			</div>
			<canvas
				ref={canvasRef}
				width={1080}
				height={1920}
				role="img"
				aria-label={`Boarding pass for ${name.trim() || 'you'}, from Earth to the Event Horizon`}
				className="mx-auto w-full max-w-[380px] border-4 border-[#698684] bg-black"
			/>
		</div>
	)
}
