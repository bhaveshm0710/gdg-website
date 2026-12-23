// Gets a photo ready for the site: the right size, round corners and a small file.
//
//   node scripts/photo.mjs team riddhi.jpg riddhi
//       a circle, saved as public/team/riddhi.webp. Cut the photo roughly around the head first.
//   node scripts/photo.mjs gallery workshop.jpg workshop
//       3:2 with round corners, saved as public/gallery/workshop.webp
//   node scripts/photo.mjs gallery poster.jpg poster 1
//       the same for a square one. The last number is the `ratio` in data/gallery.ts.
//
// Why: if the browser has to cut the corners itself, the page stops for a moment while scrolling.
import sharp from 'sharp' // comes with Next.js

const [, , kind, file, name, ratio = '1.5'] = process.argv
if (!['team', 'gallery'].includes(kind) || !file || !name) {
	console.error('Use: node scripts/photo.mjs team|gallery <photo> <name> [ratio]')
	process.exit(1)
}

const width = kind === 'team' ? 432 : 960
const height = kind === 'team' ? 432 : Math.round(960 / Number(ratio))
const radius = kind === 'team' ? 216 : Math.round(width * 0.03) // the same 3% as .gallery-photo
const shape = `<svg width="${width}" height="${height}"><rect width="100%" height="100%" rx="${radius}"/></svg>`

const out = `public/${kind}/${name}.webp`
const { size } = await sharp(file)
	.rotate() // phones save the direction of a photo separately
	.resize(width, height, { fit: 'cover', position: 'attention' })
	.composite([{ input: Buffer.from(shape), blend: 'dest-in' }])
	.webp({ quality: 78 })
	.toFile(out)
console.log(`Saved ${out}, ${Math.round(size / 1024)} KB`)
