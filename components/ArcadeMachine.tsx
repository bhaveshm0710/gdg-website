import Link from 'next/link'
import { Pixels } from '@/components/PixelArt'

const ARCADE = [
	'.k..kk...kk..k..kk..kkk',
	'k.k.k.k.k...k.k.k.k.k..',
	'kkk.kk..k...kkk.k.k.kk.',
	'k.k.k.k.k...k.k.k.k.k..',
	'k.k.k.k..kk.k.k.kk..kkk',
]
const PLAY = [
	'kk..k...k..k.k.k',
	'k.k.k..k.k.k.k.k',
	'kk..k..kkk..k..k',
	'k...k..k.k..k...',
	'k...kk.k.k..k..k',
]
const ALIEN = ['.a...a.', '..aaa..', '.a.a.a.', 'aaaaaaa', 'a.a.a.a']
const SHIP = ['..w..', '.www.', 'wwwww']
const BOOM = ['f..a..f', '..f.f..', 'a.....a', '..f.f..', 'f..a..f']
const SKY = ['', '..............d', '', '...d', '', 'd..........d']

// The game as twelve pictures: where the alien, the ship and the shot are in each
const FILM: { alien?: number; ship: number; shot?: number; boom?: boolean }[] = [
	{ alien: 1, ship: 2 },
	{ alien: 1, ship: 3 },
	{ alien: 3, ship: 4 },
	{ alien: 3, ship: 5 },
	{ alien: 6, ship: 6 },
	{ alien: 6, ship: 7 },
	{ alien: 8, ship: 8 },
	{ alien: 8, ship: 9, shot: 5 },
	{ alien: 8, ship: 9, shot: 3 },
	{ boom: true, ship: 9 },
	{ boom: true, ship: 8 },
	{ ship: 5 },
]
const at = (x: number, y = 0) => `translate(${x} ${y})`

const FLAME = ['afffa', 'eaaae', '.eae.', '..e..']

/** An arcade machine with rocket engines. The game on its screen plays itself. */
export function ArcadeMachine() {
	return (
		<Link href="/arcade" aria-label="Arcade" className="arc block outline-offset-4">
			<span aria-hidden="true" className="arc-body relative block size-[81px]">
				<svg viewBox="0 0 27 27" shapeRendering="crispEdges" className="block">
					{/* the lit sign on top */}
					<rect width="27" height="7" fill="#e4e6eb" />
					<g transform={at(2, 1)} className="arc-idle">
						<Pixels rows={ARCADE} />
					</g>
					<g transform={at(5.5, 1)} className="arc-play">
						<Pixels rows={PLAY} />
					</g>
					{/* the cabinet */}
					<path fill="#5d616b" d="M1 7h25v10h-25z" />
					<path fill="#a9aeb9" d="M2 7h1v10h-1zM24 7h1v10h-1z" />
					{/* the panel with three buttons, and the base with two engines */}
					<path fill="#d5d8de" d="M0 17h27v1h-27z" />
					<path fill="#7d828d" d="M0 18h27v2h-27z" />
					<path fill="#10160f" d="M5 17h1v2h-1z" />
					<path fill="#e4e6eb" d="M14 18h2v1h-2zM18 18h2v1h-2z" />
					<path fill="#ee8a3c" d="M22 18h2v1h-2z" />
					<path fill="#3c3f47" d="M1 20h25v2h-25z" />
					<path fill="#a9aeb9" d="M4 22h5v1h-5zM18 22h5v1h-5z" />
					{[4, 18].map((x) => (
						<g key={x} transform={at(x, 23)}>
							<Pixels rows={FLAME.slice(0, 2)} />
						</g>
					))}
				</svg>

				{/* the screen: a window on a strip of twelve pictures that moves one picture at a time */}
				<span className="absolute left-[12px] top-[21px] block h-[30px] w-[57px] overflow-hidden bg-[#0a0a0e]">
					<svg
						viewBox={`0 0 ${19 * FILM.length} 10`}
						width={57 * FILM.length}
						height={30}
						shapeRendering="crispEdges"
						className="arc-film block max-w-none"
					>
						{FILM.map(({ alien, ship, shot, boom }, index) => (
							<g key={index} transform={at(index * 19 + 1)}>
								<Pixels rows={SKY} />
								{alien !== undefined && (
									<g transform={at(alien)}>
										<Pixels rows={ALIEN} />
									</g>
								)}
								{boom && (
									<g transform={at(8)}>
										<Pixels rows={BOOM} />
									</g>
								)}
								{shot !== undefined && (
									<path fill="#ffffff" d={`M11 ${shot}h1v2h-1z`} />
								)}
								<g transform={at(ship, 7)}>
									<Pixels rows={SHIP} />
								</g>
								{/* the joystick follows the ship */}
								<g transform={at(ship % 2 ? 0 : -1, 8)}>
									<path fill="#ee8a3c" d="M0 0h3v2h-3z" />
								</g>
							</g>
						))}
					</svg>
				</span>

				{/* the long flames flicker on top of the short ones */}
				<svg
					viewBox="0 0 27 4"
					width={81}
					height={12}
					shapeRendering="crispEdges"
					className="tow-flame absolute left-0 top-[69px]"
				>
					{[4, 18].map((x) => (
						<g key={x} transform={at(x)}>
							<Pixels rows={FLAME} />
						</g>
					))}
				</svg>
			</span>
		</Link>
	)
}
