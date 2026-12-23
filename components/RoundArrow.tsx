import { ChevronLeft, ChevronRight } from 'lucide-react'

/** The round button to the next photo or planet, and with `back` to the one before. */
export function RoundArrow({
	back,
	label,
	onClick,
}: {
	back?: boolean
	label: string
	onClick: () => void
}) {
	const Arrow = back ? ChevronLeft : ChevronRight
	return (
		<button
			type="button"
			aria-label={label}
			className="p-3 rounded-full border border-white/30 bg-white/10 text-white transition-all hover:bg-white/20 hover:border-white/50 active:scale-95"
			onClick={onClick}
		>
			<Arrow size={24} />
		</button>
	)
}
