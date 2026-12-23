'use client'

import { useRef } from 'react'
import { beep } from '@/lib/beep'

type Control = {
	label: string
	/** centre x, centre y, width, height in the 1376 x 768 cockpit picture */
	at: [number, number, number, number]
	says: string
	pitch: number
	key?: boolean // one of the six square keys
	flicker?: boolean
	round?: boolean
}

const CONTROLS: Control[] = [
	{ label: 'Sticky note', at: [147, 452, 148, 134], pitch: 330, says: 'FUEL: 98%. CHAI: 4%. WE HAVE A PROBLEM.' },
	{ label: 'Key 1', at: [290, 423, 38, 38], pitch: 523, key: true, says: 'SHIELDS: OFF' },
	{ label: 'Key 2', at: [334, 423, 38, 38], pitch: 587, key: true, says: 'SHIELDS: ON. LET US LEAVE THEM ON.' },
	{ label: 'Key 3', at: [290, 473, 38, 38], pitch: 659, key: true, says: 'SCANNER: 5 SIGNALS LOST PAST THE HORIZON' },
	{ label: 'Key 4', at: [334, 473, 38, 38], pitch: 784, key: true, says: 'HELLO THERE. TRY THE OTHER BUTTONS TOO.' },
	{ label: 'Key 5', at: [290, 523, 38, 38], pitch: 880, key: true, says: 'SEAT BELTS: CHECKED' },
	{ label: 'Key 6', at: [334, 523, 38, 38], pitch: 1047, key: true, says: 'NOBODY KNOWS WHAT THIS ONE DOES' },
	{ label: 'Cabin lights', at: [281, 625, 124, 80], pitch: 196, flicker: true, says: 'CABIN LIGHTS: THAT WAS NORMAL' },
	{ label: 'Speed gauge', at: [1083, 447, 104, 104], pitch: 262, round: true, says: 'SPEED: FASTER THAN THE COLLEGE WI-FI' },
	{ label: 'Gravity gauge', at: [1197, 447, 104, 104], pitch: 220, round: true, says: 'GRAVITY: RISING' },
	{ label: 'Radio', at: [1069, 627, 40, 40], pitch: 392, says: 'RADIO: ONLY STATIC AND ONE OLD SONG' },
	{ label: 'Camera', at: [1115, 627, 40, 40], pitch: 440, says: 'CAMERA: SMILE' },
	{ label: 'Map', at: [1161, 627, 40, 40], pitch: 494, says: 'MAP: YOU ARE HERE. SO ARE WE.' },
]

const KEYS = CONTROLS.filter((control) => control.key).length

/** Makes the controls painted on the cockpit picture work. Their answers appear on the monitor. */
export function CockpitButtons({ onSay }: { onSay: (text: string) => void }) {
	const darkRef = useRef<HTMLDivElement>(null)
	const pressed = useRef(new Set<string>())

	const press = (control: Control, glow: Element | null) => {
		beep(control.pitch, 130)
		glow?.animate([{ opacity: 0.8 }, { opacity: 0 }], {
			duration: 380,
			easing: 'steps(4)',
		})
		if (
			control.flicker &&
			!matchMedia('(prefers-reduced-motion: reduce)').matches
		)
			darkRef.current?.animate(
				[{ opacity: 0.75 }, { opacity: 0.2 }, { opacity: 0.6 }, { opacity: 0 }],
				{ duration: 900 },
			)
		if (control.key) pressed.current.add(control.label)
		if (pressed.current.size < KEYS) return onSay(control.says)

		// all six keys: a little tune, and the way into the signal hunt
		pressed.current.clear()
		for (const [index, pitch] of [523, 659, 784, 1047].entries())
			setTimeout(() => beep(pitch, 160), 180 + index * 120)
		onSay('ALL KEYS WORK. NOW GO FIND THE 5 SIGNALS.')
	}

	return (
		<>
			<div
				ref={darkRef}
				aria-hidden="true"
				className="absolute inset-0 z-[16] bg-black opacity-0 pointer-events-none"
			/>
			{/* the same crop and zoom as the picture, so the spots stay on the buttons */}
			<div className="cockpit-controls pointer-events-none absolute left-1/2 top-1/2 z-[21] hidden min-[769px]:block">
				{CONTROLS.map((control) => {
					const [x, y, w, h] = control.at
					return (
						<button
							key={control.label}
							type="button"
							aria-label={control.label}
							onClick={(e) => press(control, e.currentTarget.firstElementChild)}
							className={`group pointer-events-auto absolute cursor-pointer ${
								control.round ? 'rounded-full' : ''
							}`}
							style={{
								left: `${((x - w / 2) / 1376) * 100}%`,
								top: `${((y - h / 2) / 768) * 100}%`,
								width: `${(w / 1376) * 100}%`,
								height: `${(h / 768) * 100}%`,
							}}
						>
							<span className="absolute inset-0 rounded-[inherit] bg-[#eaffd0] opacity-0" />
							<span className="absolute inset-0 rounded-[inherit] bg-[#eaffd0] opacity-0 group-hover:opacity-20" />
							{control.label === 'Key 4' && (
								<span className="cockpit-call absolute inset-0 bg-[#eaffd0]" />
							)}
						</button>
					)
				})}
			</div>
		</>
	)
}
