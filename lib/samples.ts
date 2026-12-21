/**
 * Entries marked `sample: true` in the data files are placeholders that show how a
 * feature works. They appear while developing (or with NEXT_PUBLIC_SHOW_SAMPLES=1)
 * and never on the live site.
 */
export const SHOW_SAMPLES =
	process.env.NODE_ENV !== 'production' ||
	process.env.NEXT_PUBLIC_SHOW_SAMPLES === '1'

export function withoutHiddenSamples<T extends { sample?: boolean }>(
	items: T[],
): T[] {
	return SHOW_SAMPLES ? items : items.filter((item) => !item.sample)
}
