const COLORS: Record<string, string> = {
	k: '#10160f', // outline: disappears on black, holds the shape on white
	w: '#ffffff',
	s: '#b9c4cc', // shade on white
	// the lamps and boots of the astronaut
	b: '#4285F4',
	r: '#EA4335',
	y: '#FBBC04',
	o: '#f4641e',
	// the signs: spaceship metal, from light to dark, like the title of the site
	l: '#e4e6eb',
	m: '#8d929d',
	d: '#5d616b',
	// the green cockpit screen, from light to dark
	g: '#cfe3cd',
	j: '#8fb891',
	h: '#5b7f61',
	n: '#24382a',
	// fire, from hot to cold: the glow around the black hole. The only colour on the signs
	f: '#ffe2bd',
	a: '#ee8a3c',
	e: '#b4531f',
	c: '#ffa961',
}

/**
 * Pixel art written as text: one letter is one pixel. All pixels of one colour become
 * one path, so a whole drawing is only a handful of elements.
 */
export function Pixels({ rows, color }: { rows: string[]; color?: string }) {
	const paths: Record<string, string> = {}
	rows.forEach((row, y) => {
		for (const run of row.matchAll(/([a-z])\1*/g)) {
			const fill = color ?? COLORS[run[1]]
			const width = run[0].length
			paths[fill] = `${paths[fill] ?? ''}M${run.index} ${y}h${width}v1h-${width}z`
		}
	})
	return Object.entries(paths).map(([fill, d]) => (
		<path key={fill} fill={fill} d={d} />
	))
}
