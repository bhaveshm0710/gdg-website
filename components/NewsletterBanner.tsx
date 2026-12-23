import Link from 'next/link'
import { Pixels } from '@/components/PixelArt'

// One letter is one pixel. An envelope with fins and a glowing seal, flying to the right.
const ENVELOPE = [
	'.....mm...........',
	'.....mmmmkkkkkkkkk',
	'.....kmmwwwwwwwmmk',
	'.....kwmmwwwwwmmwk',
	'.....kwwmmwwwmmwwk',
	'.....kwwwmaaammwwk',
	'.....kwwwwaaawwwwk',
	'.....kwwmmwwwmmwwk',
	'.....kwmmwwwwwmmwk',
	'.....kmmwwwwwwwmmk',
	'.....mmmmkkkkkkkkk',
	'.....mm...........',
]
const FLAME_LONG = ['', '', '', '...ee', '.eeaa', 'eeaaf', 'eeaaf', '.eeaa', '...ee']
const FLAME_SHORT = ['', '', '', '....e', '..eaa', '.eaff', '.eaff', '..eaa', '....e']

const PLATES = ['#8d929d', '#5d616b'] // two kinds of metal, one after the other
const IDLE = [...'NEWSLETTER']
const LAUNCHED = [...'BLAST OFF!'] // the same ten letters wide

/**
 * The way to the newsletter: a letter with an engine, towing a banner of metal plates.
 * Point at it and it flies off the screen, then swoops back in.
 * The link itself never moves, so the pointer cannot lose it halfway.
 */
export function NewsletterBanner() {
	return (
		<Link
			href="/newsletter"
			aria-label="Newsletter"
			className="tow block outline-offset-4"
		>
			<span aria-hidden="true" className="tow-flight flex items-center">
				<span
					className="tow-piece tow-tail"
					style={{ '--i': IDLE.length } as React.CSSProperties}
				/>
				{IDLE.map((letter, index) => (
					<span
						key={index}
						className="tow-piece"
						style={
							{
								'--i': IDLE.length - 1 - index,
								'--plate': PLATES[index % PLATES.length],
							} as React.CSSProperties
						}
					>
						<span className="tow-idle">{letter}</span>
						<span className="tow-launched">{LAUNCHED[index]}</span>
					</span>
				))}
				<span className="tow-rocket relative block">
					<svg viewBox="0 0 20 12" width={60} height={36} shapeRendering="crispEdges">
					{/* two ropes, from the fins to the corners of the banner */}
					<path
						d="M0 1h3v-1h4v1h-4v1h-3zM0 10h3v1h4v1h-4v-1h-3z"
						fill="#7d828d"
					/>
					<g transform="translate(2 0)">
						<Pixels rows={FLAME_SHORT} />
						<Pixels rows={ENVELOPE} />
					</g>
					</svg>
					{/* the short flame always burns; the long one flickers on top */}
					<svg
						viewBox="-2 0 20 12"
						width={60}
						height={36}
						shapeRendering="crispEdges"
						className="tow-flame absolute inset-0"
					>
						<Pixels rows={FLAME_LONG} />
					</svg>
				</span>
			</span>
		</Link>
	)
}
