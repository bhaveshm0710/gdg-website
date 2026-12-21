/**
 * Mission patches: a space badge for every event somebody attended.
 *
 * Run `node scripts/new-patch.mjs` for each event. It prints a secret link (turn that into a
 * QR code and show it at the venue) and the `codeHash` line to paste here. Only the hash is
 * public, so nobody can collect a patch by reading this file.
 */
export type Patch = {
	id: string
	event: string
	date: string
	short: string // 3 to 5 letters stitched on the patch
	color: string
	codeHash: string
	sample?: boolean
}

export const SAMPLE_CODE = 'sample-orbit'

export const patches: Patch[] = [
	{
		id: 'sample',
		sample: true,
		event: 'Sample patch',
		date: '2026-12-21',
		short: 'GDG',
		color: '#4285F4',
		codeHash: '40e22a119b5da657690c3834aec996aed4915d67a1ea1a2665c0efe4ba52308e',
	},
]
