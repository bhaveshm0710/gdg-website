import { cn } from '@/lib/utils'

export type GameProps = {
	/** true after "Play again": skip the instructions */
	autoStart: boolean
	onScore: (score: number) => void
	onOver: (score: number, note: string) => void
}

export const randomInt = (min: number, max: number) =>
	min + Math.floor(Math.random() * (max - min + 1))

export function shuffle<T>(list: readonly T[]): T[] {
	const copy = [...list]
	for (let i = copy.length - 1; i > 0; i--) {
		const j = randomInt(0, i)
		;[copy[i], copy[j]] = [copy[j], copy[i]]
	}
	return copy
}

export const buttonClass =
	'px !px-7'

export function Intro({
	symbol,
	children,
	onStart,
}: {
	symbol: string
	children: React.ReactNode
	onStart: () => void
}) {
	return (
		<div className="flex flex-col items-center text-center gap-6 py-8">
			<p className="font-pixel text-8xl text-[#ffde59]">{symbol}</p>
			<p className="max-w-md text-lg text-white/80 leading-relaxed">
				{children}
			</p>
			<button type="button" onClick={onStart} className={buttonClass}>
				Start
			</button>
		</div>
	)
}

/** Shrinks from full to empty in `ms`. Give it a new key to restart it. */
export function TimerBar({ ms, paused = false }: { ms: number; paused?: boolean }) {
	return (
		<div className="h-1.5 w-full bg-[#283438] overflow-hidden">
			<div
				className="arcade-timer h-full bg-white origin-left"
				style={{
					animationDuration: `${ms}ms`,
					animationPlayState: paused ? 'paused' : 'running',
				}}
			/>
		</div>
	)
}

export const answerClass = (state: 'open' | 'right' | 'wrong' | 'other') =>
	cn(
		' border-4 px-5 py-3 text-left font-pixel text-2xl text-white',
		{
			open: 'border-[#98ac97] hover:bg-[#98ac97] hover:text-black',
			right: 'border-[#0F9D58] bg-[#0F9D58]/30',
			wrong: 'border-[#DB4437] bg-[#DB4437]/30',
			other: 'border-[#405147] opacity-50',
		}[state],
	)
