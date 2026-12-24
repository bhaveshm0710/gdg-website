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

// The astronaut helmet around every photo of the team, twice: at rest, and with a lit visor for the
// person under the mouse. One unit is 1% of the photo, and the middle of the photo is 0 0.
const HELMET = { left: -65, top: -66, width: 130, height: 150 }
const HELMET_SCALE = 3.2

/** A place on a circle around the photo: 0 is at the top, 90 on the right. */
const spot = (radius, degrees) => {
	const angle = ((degrees - 90) * Math.PI) / 180
	return `${(Math.cos(angle) * radius).toFixed(1)} ${(Math.sin(angle) * radius).toFixed(1)}`
}

const LAMPS = ['#4285f4', '#ea4335', '#fbbc04', '#34a853']
const helmet = (id, { glow, edge }) => `
<defs>
  <clipPath id="shell${id}"><path d="M0-64.5C33-64.5 60-38 60-4C60 24 47 46 27 57Q0 64-27 57C-47 46-60 24-60-4C-60-38-33-64.5 0-64.5z"/></clipPath>
  <clipPath id="collar${id}"><path d="M-47 40Q0 80 47 40L56 55Q57 60 52 63Q28 76 0 81.5Q-28 76-52 63Q-57 60-56 55z"/></clipPath>
  <mask id="open${id}"><rect x="-70" y="-70" width="140" height="160" fill="#fff"/><circle r="49.3" fill="#000"/></mask>
  <linearGradient id="glass${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<g mask="url(#open${id})">
  <!-- collar -->
  <g clip-path="url(#collar${id})">
    <path fill="#cb6627" d="M-60 30H60V90H-60z"/>
    <path fill="#99441a" d="M-60 60Q0 92 60 60V90H-60z"/>
    <path fill="#e58c4a" d="M-52 53Q-40 63-25 68L-26 72Q-43 67-54 58zM30 66.5Q42 62 51 54L52 57Q44 65 31 70z"/>
    <path fill="none" stroke="#7d3510" stroke-width="1.3" d="M-31 60L-35 74M31 60L35 74"/>
    <path fill="none" stroke="#26343a" stroke-width="11" d="M-50 41Q0 80 50 41"/>
    <path fill="none" stroke="#4d626b" stroke-width="2" d="M-50 44.5Q0 83.5 50 44.5"/>
  </g>
  <!-- ears -->
  ${[1, -1].map((s) => `<g transform="scale(${s} 1)"><rect x="50" y="-20" width="14.5" height="38" rx="5.5" fill="#cb6627"/><path fill="#99441a" d="M50 8H64.5V12.5Q64.5 18 59 18H50z"/><rect x="60.2" y="-15" width="2.3" height="17" rx="1.15" fill="#ffc08a"/></g>`).join('')}
  <!-- shell -->
  <g clip-path="url(#shell${id})">
    <path fill="#a7b2ba" d="M-70-70H70V70H-70z"/>
    <ellipse cx="-3.5" cy="-5" rx="59" ry="59.5" fill="#dde3e7"/>
    <path fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" d="M${spot(58.5, -62)}A58.5 58.5 0 0 1 ${spot(59.5, -27)}"/>
    <path fill="none" stroke="#8b979f" stroke-width="1.2" d="M${spot(52, 40)}L${spot(70, 40)}M${spot(52, -40)}L${spot(70, -40)}M${spot(52, 118)}L${spot(70, 118)}M${spot(52, -118)}L${spot(70, -118)}"/>
    <path fill="#eef2f4" stroke="#8b979f" stroke-width="1.1" d="M${spot(56.2, -17)}A56.2 56.2 0 0 1 ${spot(56.2, 17)}L${spot(62.8, 14.5)}A62.8 62.8 0 0 0 ${spot(62.8, -14.5)}z"/>
  </g>
  ${LAMPS.map((c, i) => { const [x, y] = spot(59.3, (i - 1.5) * 6).split(' '); return `<circle cx="${x}" cy="${y}" r="1.75" fill="${c}"/>` }).join('')}
  <!-- rim of the visor -->
  <circle r="53.3" fill="none" stroke="${edge}" stroke-width="3.2"/>
  <circle r="50.3" fill="none" stroke="#1b2428" stroke-width="3.2"/>
  ${glow ? `<circle r="51.8" fill="none" stroke="#ffd9b3" stroke-width="1"/>` : `<path fill="none" stroke="#f5f8f9" stroke-width="1.3" stroke-linecap="round" d="M${spot(54, -75)}A54 54 0 0 1 ${spot(54, -20)}"/>`}
</g>
<!-- light on the glass, only at the edge, so that the face stays clear -->
<path fill="url(#glass${id})" d="M${spot(46.5, -78)}A46.5 46.5 0 0 1 ${spot(46.5, -22)}A62 62 0 0 0 ${spot(46.5, -78)}z"/>
`

const HELMETS = [{ edge: '#6f7d85' }, { edge: '#ffa961', glow: true }]
const [helmetWidth, helmetHeight] = [HELMET.width * HELMET_SCALE, HELMET.height * HELMET_SCALE]
const helmets = `<svg xmlns="http://www.w3.org/2000/svg" width="${helmetWidth * 2}" height="${helmetHeight}">
	${HELMETS.map(
		(look, i) => `<svg x="${i * helmetWidth}" width="${helmetWidth}" height="${helmetHeight}" viewBox="${Object.values(HELMET).join(' ')}">${helmet(i, look)}</svg>`,
	).join('')}
</svg>`
const { size: helmetSize } = await sharp(Buffer.from(helmets))
	.webp({ quality: 86, alphaQuality: 90 })
	.toFile('public/media/helmet.webp')
console.log(`helmet.webp, ${helmetSize} bytes`)
