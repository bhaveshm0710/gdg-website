/* eslint-disable @next/next/no-img-element */
'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

type LoopVideoProps = {
	src: string
	still: string
	/** An animated picture for browsers that refuse to play the video. */
	moving: string
	/** The same for upright phones, cut to the part they show. */
	movingPhone?: string
	/** False while nobody can see it. */
	play?: boolean
	className?: string
	style?: React.CSSProperties
}

/**
 * A silent video that loops in the background.
 *
 * iPhones in Low Power Mode do not start a video by themselves. They show their own play button
 * on top of it, and the picture stands still. So the video is invisible until it really plays.
 * If the browser refuses, an animated picture takes its place: that rule is only for videos.
 */
export function LoopVideo({
	src,
	still,
	moving,
	movingPhone,
	play = true,
	className,
	style,
}: LoopVideoProps) {
	const ref = useRef<HTMLVideoElement>(null)
	const [state, setState] = useState<'waiting' | 'playing' | 'refused'>('waiting')

	useEffect(() => {
		const video = ref.current
		if (!video) return
		if (!play) return video.pause()
		let gone = false
		const start = () => {
			if (document.hidden) return
			video.play().then(
				() => !gone && setState('playing'),
				(error: DOMException) => {
					// an AbortError only means that we paused it before it could start
					if (!gone && error.name !== 'AbortError') setState('refused')
				},
			)
		}
		start()
		// phones pause it when people switch to another app
		document.addEventListener('visibilitychange', start)
		return () => {
			gone = true
			document.removeEventListener('visibilitychange', start)
		}
	}, [play])

	const fill = cn('absolute inset-0 h-full w-full object-cover', className)

	return (
		<>
			{state !== 'playing' && (
				<img src={still} alt="" decoding="sync" className={fill} style={style} />
			)}
			{state === 'refused' ? (
				<picture>
					{movingPhone && (
						<source
							media="(max-width: 767px) and (max-aspect-ratio: 4/5)"
							srcSet={movingPhone}
						/>
					)}
					<img src={moving} alt="" className={fill} style={style} />
				</picture>
			) : (
				<video
					ref={ref}
					src={src}
					poster={still}
					loop
					muted
					playsInline
					aria-hidden="true"
					className={cn(fill, state === 'waiting' && 'opacity-0')}
					style={style}
				/>
			)}
		</>
	)
}
