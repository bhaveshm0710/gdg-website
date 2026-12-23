import Link from 'next/link'
import { Pixels } from '@/components/PixelArt'

// Line drawings, one letter is one pixel. They have the silver of the title at the top of the page.
const MACHINE = [
	'..xxxxxxxxxxxxxxxxxx..',
	'.x..................x.',
	'..xxxxxxxxxxxxxxxxxx..',
	...Array(11).fill('..x................x..'),
	'.xxxxxxxxxxxxxxxxxxxx.',
	'x....................x',
	'x....................x',
	'xxxxxxxxxxxxxxxxxxxxxx',
	'....xxxx......xxxx....',
]
const ALIEN = [
	'..x.....x..',
	'...x...x...',
	'..xxxxxxx..',
	'.xx.xxx.xx.',
	'xxxxxxxxxxx',
	'x.xxxxxxx.x',
	'x.x.....x.x',
	'...xx.xx...',
]

const LETTER = [
	'.xxxxxxxxxxxxxxxxxxxx.',
	'.xx................xx.',
	'.x.xx............xx.x.',
	'.x...xx........xx...x.',
	'.x.....xx....xx.....x.',
	...Array(8).fill('.x..................x.'),
	'.xxxxxxxxxxxxxxxxxxxx.',
	'x.......xxxxxx.......x',
	'xx.......xxxx.......xx',
]
const SEAL = ['.xxxx.', 'xxxxxx', 'xxxxxx', '.xxxx.']
const FLAME = ['xxxx', '.xx.']

function Sign({
	href,
	label,
	lines,
	className,
	children,
}: {
	href: string
	label: string
	lines: string[]
	className: string
	children: React.ReactNode
}) {
	const silver = `silver-${label}`
	return (
		<Link href={href} aria-label={label} title={label} className={`sign ${className}`}>
			<svg
				aria-hidden="true"
				viewBox="0 0 22 20"
				width={44}
				height={40}
				shapeRendering="crispEdges"
				className="overflow-visible"
			>
				<linearGradient id={silver} gradientUnits="userSpaceOnUse" x2="20" y2="20">
					<stop stopColor="#ffffff" />
					<stop offset="1" stopColor="#b0b6c2" />
				</linearGradient>
				<g className="sign-art">
					<Pixels rows={lines} color={`url(#${silver})`} />
					{children}
				</g>
			</svg>
			<span aria-hidden="true" className="sign-label">
				{label}
			</span>
		</Link>
	)
}

/** An arcade machine. The alien on its screen steps from side to side. */
export function ArcadeSign() {
	return (
		<Sign href="/arcade" label="Arcade" lines={MACHINE} className="sign-arcade">
			<g transform="translate(5 4)">
				<g className="sign-glow sign-alien">
					<Pixels rows={ALIEN} color="currentColor" />
				</g>
			</g>
		</Sign>
	)
}

/** A letter that hovers on a small engine. Point at it and it starts to lift off. */
export function NewsletterSign() {
	return (
		<Sign href="/newsletter" label="Newsletter" lines={LETTER} className="sign-letter">
			<g transform="translate(8 5)" className="sign-glow">
				<Pixels rows={SEAL} color="currentColor" />
			</g>
			<g transform="translate(9 16)" className="sign-glow sign-flame">
				<Pixels rows={FLAME} color="currentColor" />
			</g>
		</Sign>
	)
}
