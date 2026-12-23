import { chapterPhoto, photo } from '@/data/events'

/**
 * The photos of the gallery, newest first.
 *
 * image    A file in public/gallery, or photo() and chapterPhoto() for pictures on Cloudinary.
 *          About 1000 pixels wide is enough.
 * ratio    Width divided by height. Leave it out for normal photos (3:2).
 */
export type GalleryItem = {
	image: string
	title: string
	description: string
	ratio?: number
}

export const galleryItems: GalleryItem[] = [
	{
		image: chapterPhoto('blob_PHsO54u'),
		title: 'Flo State',
		description: 'AI workshop with Flo101, December 2026',
	},
	{
		image: chapterPhoto('blob_Lr8EpfI', 'w_800,h_800'),
		title: 'Into The GDGVerse',
		description: 'Orientation and workshops, October 2026',
		ratio: 1,
	},
	{
		image: chapterPhoto('blob_boSgcKs', 'w_800,h_800'),
		title: 'WOW Pune',
		description: 'With GDG on Campus chapters from across the city, April 2026',
		ratio: 1,
	},
	{
		image: photo('v1768414115/IDG_20260113_184946_355_r8ieq4.jpg'),
		title: 'Bonding with the Team',
		description: 'January 2026',
	},
	{
		image: '/gallery/jams.webp',
		title: 'Google Cloud Study Jams',
		description: 'Cloud computing workshops, October 2025',
	},
	{
		image: '/gallery/networking.webp',
		title: 'VIT Pune & Cummins Networking',
		description: 'Building the future together, one sprint at a time',
	},
	{
		image: '/gallery/devx.webp',
		title: 'devX Workshop',
		description: 'Multi-day speaker series, March 2025',
	},
	{
		image: '/gallery/web3.webp',
		title: 'Web3',
		description: 'Blockchain & crypto',
	},
	{
		image: '/gallery/flutter.webp',
		title: 'Flutter Forge',
		description: 'Flutter workshop, March 2024',
	},
	{
		image: '/gallery/mog.webp',
		title: 'Mogging',
		description: 'Team bonding',
		ratio: 2,
	},
]
