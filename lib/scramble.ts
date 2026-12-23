import { gsap } from 'gsap'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'

gsap.registerPlugin(ScrambleTextPlugin)

/**
 * The letters scramble on a spare element and are only shown through CSS (.scramble).
 * So the page always holds the real words, never half of them: Google once saved our
 * title as "Google DeveXDOO0DOXO".
 */
export function scrambleIn(
	element: HTMLElement | null,
	delay: number,
	duration: number,
	scrambleText: gsap.TweenVars['scrambleText'],
) {
	if (!element) return
	const spare = document.createElement('span')
	return gsap.to(spare, {
		delay,
		duration,
		scrambleText,
		onUpdate: () => {
			element.dataset.text = spare.textContent ?? ''
		},
	})
}
