'use client'

import { useEffect, useRef, useState } from 'react'
import { beep } from '@/lib/beep'
import { collectSignal } from '@/lib/signals'
import { readStore, writeStore } from '@/lib/store'

// Where the hole sits inside the hero video, as a part of its width and height
const HOLE = { x: 0.34, y: 0.32, radius: 0.085 }
const FULL_MS = 1800 // how long to hold before it gives something back
const PIXEL = 3 // the canvas is drawn small and scaled up, so every star is a square

type Star = {
	angle: number
	distance: number
	size: number
	color: string
	out: number // 0 while falling in, otherwise its speed on the way out
}

const COLORS = ['#fff', '#fff', '#ffe6a9', '#a9c7ff']
const BURST = ['#4f6dff', '#ff5757', '#ffde59', '#7ed957']

/** Hold the black hole and it pulls in the stars and the title. Let go and they fly back out. */
export function BlackHole() {
	const canvasRef = useRef<HTMLCanvasElement>(null)
	const buttonRef = useRef<HTMLButtonElement>(null)
	const [hint, setHint] = useState(false)

	useEffect(() => {
		if (readStore('fed-black-hole', false)) return
		const timer = setTimeout(() => setHint(true), 6500)
		return () => clearTimeout(timer)
	}, [])

	useEffect(() => {
		const canvas = canvasRef.current!
		const button = buttonRef.current!
		const hero = canvas.parentElement!
		const ctx = canvas.getContext('2d')!
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
		const hole = { x: 0, y: 0, radius: 0 }
		let stars: Star[] = []
		let holdingSince = 0
		let given = false
		let frame = 0
		let last = 0

		// The same arithmetic the browser uses for object-fit: cover
		const place = () => {
			const { clientWidth: w, clientHeight: h } = hero
			const scale = Math.max(w / 1920, h / 1080)
			const videoWidth = 1920 * scale
			const side = innerWidth >= 1024 ? 0 : innerWidth >= 768 ? 0.2 : 0.5
			hole.x = (w - videoWidth) * side + HOLE.x * videoWidth
			hole.y = (h - 1080 * scale) / 2 + HOLE.y * 1080 * scale
			hole.radius = HOLE.radius * videoWidth
			const size = hole.radius * 2.4
			button.style.width = button.style.height = `${size}px`
			button.style.left = `${hole.x - size / 2}px`
			button.style.top = `${hole.y - size / 2}px`
			// on phones the middle of the hole is off the screen
			button.style.setProperty(
				'--hint-x',
				`${Math.max(size / 2, size / 2 - hole.x + 44)}px`,
			)
			canvas.width = Math.ceil(w / PIXEL)
			canvas.height = Math.ceil(h / PIXEL)
		}

		const star = (): Star => ({
			angle: Math.random() * Math.PI * 2,
			distance: hole.radius * (1.8 + Math.random() * 4),
			size: Math.random() < 0.8 ? 1 : 2,
			color: COLORS[(Math.random() * COLORS.length) | 0],
			out: 0,
		})

		const release = () => {
			if (!holdingSince) return
			holdingSince = 0
			delete hero.dataset.pull
			for (const s of stars) s.out ||= 500 + Math.random() * 700
		}

		const draw = (now: number) => {
			const seconds = Math.min(Math.max(now - last, 0), 50) / 1000
			last = now
			ctx.globalAlpha = 1
			ctx.clearRect(0, 0, canvas.width, canvas.height)

			if (holdingSince) {
				for (let i = 0; i < 4 && stars.length < 170; i++) stars.push(star())
				if (now - holdingSince > FULL_MS && !given) {
					given = true
					for (let i = 0; i < 90; i++)
						stars.push({
							...star(),
							distance: hole.radius * 0.6,
							size: 2,
							color: BURST[i % 4],
							out: 400 + Math.random() * 900,
						})
					beep(880, 260)
					collectSignal('blackhole')
				}
			}

			const far = Math.hypot(hero.clientWidth, hero.clientHeight)
			stars = stars.filter((s) => {
				if (s.out) s.distance += s.out * seconds
				else {
					// the closer it gets, the faster it falls and turns
					const pull = hole.radius / Math.max(s.distance, 1)
					s.distance -= (90 + 520 * pull) * seconds
					s.angle += (0.5 + 3 * pull) * seconds
				}
				if (s.out ? s.distance > far * 0.6 : s.distance < hole.radius * 0.5)
					return false
				ctx.globalAlpha = s.out ? Math.max(0, 1 - s.distance / (far * 0.6)) : 1
				ctx.fillStyle = s.color
				ctx.fillRect(
					((hole.x + Math.cos(s.angle) * s.distance) / PIXEL) | 0,
					((hole.y + Math.sin(s.angle) * s.distance * 0.75) / PIXEL) | 0,
					s.size,
					s.size,
				)
				return true
			})
			// nothing left to draw: stop, so the page costs nothing
			frame = holdingSince || stars.length ? requestAnimationFrame(draw) : 0
		}

		const hold = () => {
			if (holdingSince) return
			setHint(false)
			writeStore('fed-black-hole', true)
			beep(110, 400)
			if (calm) return collectSignal('blackhole')
			given = false
			holdingSince = last = performance.now()
			hero.dataset.pull = ''
			if (!frame) frame = requestAnimationFrame(draw)
		}
		const onPointer = (e: PointerEvent) => {
			if (e.button === 0) hold()
		}
		const onKey = (e: KeyboardEvent) => {
			if (e.key !== 'Enter' && e.key !== ' ') return
			e.preventDefault()
			hold()
		}
		const onMenu = (e: Event) => e.preventDefault() // a long press on a phone

		place()
		const resize = new ResizeObserver(place)
		resize.observe(hero)
		button.addEventListener('pointerdown', onPointer)
		button.addEventListener('keydown', onKey)
		button.addEventListener('keyup', release)
		button.addEventListener('blur', release)
		button.addEventListener('contextmenu', onMenu)
		addEventListener('pointerup', release)
		addEventListener('pointercancel', release)
		return () => {
			cancelAnimationFrame(frame)
			resize.disconnect()
			button.removeEventListener('pointerdown', onPointer)
			button.removeEventListener('keydown', onKey)
			button.removeEventListener('keyup', release)
			button.removeEventListener('blur', release)
			button.removeEventListener('contextmenu', onMenu)
			removeEventListener('pointerup', release)
			removeEventListener('pointercancel', release)
		}
	}, [])

	return (
		<>
			<canvas
				ref={canvasRef}
				aria-hidden="true"
				className="absolute inset-0 z-[1] h-full w-full pointer-events-none"
				style={{ imageRendering: 'pixelated' }}
			/>
			<button
				ref={buttonRef}
				type="button"
				aria-label="Hold the black hole"
				className="hole absolute z-[2] cursor-grab active:cursor-grabbing select-none rounded-full"
			>
				<span aria-hidden="true" data-on={hint} className="hole-hint">
					hold me
				</span>
			</button>
		</>
	)
}
