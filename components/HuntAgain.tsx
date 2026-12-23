import Link from 'next/link'
import { SIGNALS, hideSignalsAgain, useSignals } from '@/lib/signals'

/** For people who won the signal hunt: the stars they caught are gone, this brings them back. */
export function HuntAgain() {
	const caught = useSignals().length

	return caught === SIGNALS.length ? (
		<div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
			<Link href="/" onClick={hideSignalsAgain} className="px px-metal">
				Hunt again
			</Link>
			<p className="text-sm text-white/80">
				You caught all the stars, so the home page has none left. This puts them back.
			</p>
		</div>
	) : (
		<p className="mt-4 text-sm text-white/80">
			You are hunting again: {caught} of {SIGNALS.length} so far.{' '}
			<Link href="/" className="font-bold underline">
				Back to the stars
			</Link>
		</p>
	)
}
