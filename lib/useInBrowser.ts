import { useSyncExternalStore } from 'react'

const never = () => () => {}

/**
 * False while the page is built, true in the browser. For everything that depends on today's
 * date: the page may have been built weeks ago.
 */
export const useInBrowser = () =>
	useSyncExternalStore(
		never,
		() => true,
		() => false,
	)
