/** Opens the phone's share sheet with the picture, or downloads it where that is not possible. */
export async function shareImage(canvas: HTMLCanvasElement, name: string) {
	const blob = await new Promise<Blob>((resolve) =>
		canvas.toBlob((result) => resolve(result!), 'image/png'),
	)
	const file = new File([blob], name, { type: 'image/png' })
	try {
		if (navigator.canShare?.({ files: [file] }))
			return await navigator.share({ files: [file] })
	} catch {
		return // closed the share sheet
	}
	const link = document.createElement('a')
	link.href = URL.createObjectURL(file)
	link.download = name
	link.click()
	setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}

/** The black sky with square stars behind every picture we make. */
export function drawSky(ctx: CanvasRenderingContext2D) {
	const { width, height } = ctx.canvas
	ctx.fillStyle = '#000'
	ctx.fillRect(0, 0, width, height)
	let seed = 7 // always the same sky, so it does not jump while you type
	const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
	for (let i = 0; i < 260; i++) {
		ctx.globalAlpha = 0.2 + random() * 0.8
		ctx.fillStyle = ['#fff', '#fff', '#a9c7ff', '#ffe6a9'][i % 4]
		const size = random() < 0.85 ? 4 : 8
		ctx.fillRect(random() * width, random() * height, size, size)
	}
	ctx.globalAlpha = 1
}
