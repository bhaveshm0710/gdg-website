// Draws the small pictures that stand in for effects of the browser, into public/media:
//
//   node scripts/pictures.mjs
//
// They look the same as the effect, but the browser does not stop to prepare them the first time.
import sharp from 'sharp' // comes with Next.js

const save = async (name, picture, options) => {
	const { size } = await picture.png(options).toFile(`public/media/${name}.png`)
	console.log(`${name}.png, ${size} bytes`)
}

/** A picture that is one pixel wide or high. `colour(place)` gives [red, green, blue, see-through 0-255]. */
const strip = (name, width, height, colour) => {
	const count = width * height
	const pixels = Array.from({ length: count }, (_, i) => colour(i, (i + 0.5) / count)).flat()
	return save(name, sharp(Buffer.from(pixels.map(Math.round)), { raw: { width, height, channels: 4 } }))
}

const hex = (colour) => [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16))
const mix = (from, to, share) => from.map((value, i) => value + (to[i] - value) * share)

// The strip of our printed newsletter: four colours, 32 pixels each
const TILES = ['#4f6dff', '#ff5757', '#ffde59', '#7ed957'].map(hex)
await strip('tiles', 2560, 1, (x) => [...TILES[Math.floor(x / 32) % 4], 255])

// The dashed route between the planets of the team
await strip('route', 1240, 1, (x) => [...hex('#566066'), x % 10 < 4 ? 150 : 0])

// The colour of the title "Our Mission", from warm to white
await strip('title-warm', 256, 1, (_, at) => [...mix([255, 214, 167], [255, 255, 255], at), 255])

// Footer: what is solid at 30% of the height fades out until the bottom
await strip('fade-out', 1, 256, (_, at) => [0, 0, 0, 255 * Math.min(1, (1 - at) / 0.7)])

// Events: how dark a photo gets from its top to its bottom, so the words on it are easy to read
const shade = (name, top, [place, middle]) =>
	strip(name, 1, 256, (_, at) => {
		const [dark] = at < place ? mix([top], [middle], at / place) : mix([middle], [1], (at - place) / (1 - place))
		return [0, 0, 0, 255 * dark]
	})
await shade('shade-wheel', 0, [0.5, 0.5])
await shade('shade-poster', 0, [0.5, 0.7])
await shade('shade-card', 0.55, [0.25, 0.85])

// The LinkedIn and GitHub signs of the team. Columns: LinkedIn, GitHub.
// Rows: with a link, under the mouse, without a link yet.
const CELL = 144

const SIGNS = [
	{
		size: 0.46,
		viewBox: [1.5, 0.7, 14],
		shape: 'M2.2 6h2.7v7.8H2.2zM3.55 1.6a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2zM6.6 6h2.6v1.1c.5-.8 1.4-1.3 2.6-1.3 2.4 0 3.2 1.6 3.2 3.9v4.1h-2.7v-3.6c0-1.1-.3-1.9-1.4-1.9s-1.6.8-1.6 1.9v3.6H6.6z',
	},
	{
		size: 0.51,
		viewBox: [1.5, 3.2, 12.8],
		shape: 'M10.55 15.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A8 8 0 0 0 10.55 15.59z',
	},
]

const LOOKS = [
	{ disc: '#0b1013', ring: '#e9f0f2', sign: '#ffffff' },
	{ disc: '#ffa961', ring: '#ffe3c7', sign: '#0b1013' },
	{ disc: '#0b1013', ring: '#7b878d', sign: '#a9b4b9' },
]

const moon = ({ size, viewBox: [x, y, width], shape }, { disc, ring, sign }, column, row) => {
	const scale = (CELL * size) / width
	const corner = (CELL * (1 - size)) / 2
	return `<g transform="translate(${column * CELL} ${row * CELL})">
		<circle cx="${CELL / 2}" cy="${CELL / 2}" r="${CELL / 2 - 1}" fill="#0a0a0a"/>
		<circle cx="${CELL / 2}" cy="${CELL / 2}" r="${CELL * 0.435}" fill="${disc}" stroke="${ring}" stroke-width="${CELL * 0.045}"/>
		<path transform="translate(${corner} ${corner}) scale(${scale}) translate(${-x} ${-y})" d="${shape}" fill="${sign}"/>
	</g>`
}

const moons = `<svg xmlns="http://www.w3.org/2000/svg" width="${CELL * 2}" height="${CELL * LOOKS.length}">
	${LOOKS.flatMap((look, row) => SIGNS.map((sign, column) => moon(sign, look, column, row))).join('\n')}
</svg>`
await save('moons', sharp(Buffer.from(moons)), { palette: true })
