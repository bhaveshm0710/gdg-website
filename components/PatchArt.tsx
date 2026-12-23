import type { Patch } from '@/data/patches'
import { cn } from '@/lib/utils'

/** Given for finding all five signals on the home page. */
export const SIGNAL_PATCH = {
	event: 'Signal Hunter',
	short: 'SIGNAL',
	color: '#d9a300',
}

export function PatchArt({
	patch,
	owned = true,
}: {
	patch: Pick<Patch, 'event' | 'short' | 'color'>
	owned?: boolean
}) {
	const color = owned ? patch.color : '#6b7280'
	return (
		<svg
			viewBox="0 0 200 200"
			role="img"
			aria-label={`${patch.event} patch${owned ? '' : ', not collected yet'}`}
			className={cn('w-full max-w-[180px]', !owned && 'opacity-40')}
		>
			<circle cx="100" cy="100" r="96" fill="#05070f" />
			<circle
				cx="100"
				cy="100"
				r="90"
				fill="none"
				stroke={color}
				strokeWidth="7"
				strokeDasharray="7 3"
			/>
			<circle cx="100" cy="100" r="80" fill="none" stroke={color} strokeWidth="1.5" />
			{[
				[52, 56, 2.2],
				[146, 48, 1.8],
				[158, 122, 2.2],
				[44, 128, 1.6],
				[120, 36, 1.4],
				[78, 160, 1.8],
			].map(([x, y, r]) => (
				<circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" opacity=".85" />
			))}
			<circle cx="100" cy="92" r="33" fill={color} />
			<ellipse
				cx="100"
				cy="92"
				rx="60"
				ry="13"
				fill="none"
				stroke="#fff"
				strokeWidth="3"
				transform="rotate(-16 100 92)"
			/>
			<path d="M67 92a33 33 0 0 1 66 0z" fill={color} />
			<text
				x="100"
				y="154"
				textAnchor="middle"
				fill="#fff"
				fontSize="21"
				fontWeight="800"
				letterSpacing="2"
			>
				{patch.short}
			</text>
		</svg>
	)
}
