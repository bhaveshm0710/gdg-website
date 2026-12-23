import type { SyntheticEvent } from 'react'

/**
 * For `onError` of a photo. Some photos come from other servers, and on a weak connection one
 * can fail: try it once more, and if that fails too, show the plain dark card instead of a
 * broken picture.
 */
export function retryImage({ currentTarget: photo }: SyntheticEvent<HTMLImageElement>) {
	if (photo.dataset.retried) {
		photo.style.visibility = 'hidden'
		return
	}
	photo.dataset.retried = 'true'
	const { src } = photo
	setTimeout(() => {
		photo.src = src
	}, 1500)
}
