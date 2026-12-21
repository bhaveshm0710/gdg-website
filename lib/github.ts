export const GITHUB_ORG = 'gdgvitpune'

export type GithubActivity = {
	/** false when GitHub could not be reached and this is the saved copy */
	live: boolean
	commits: {
		message: string
		author: string
		repo: string
		date: string
		url: string
	}[]
	contributors: { name: string; count: number; url: string }[]
	/** 'month' if somebody committed this month, otherwise 'all' */
	contributorsPeriod: 'month' | 'all'
}

const repoUrl = (repo: string) => `https://github.com/${GITHUB_ORG}/${repo}`

/** Shown only if GitHub is unreachable. Taken on 21 Dec 2026. */
export const savedActivity: GithubActivity = {
	live: false,
	commits: [
		['Initial commit', 'rokadepiyush49-rgb', 'daily-bread', '2026-05-20'],
		['feat: add third edition of newsletter', 'AdityaBhattacharya1', 'gdg-website', '2026-04-01'],
		['session storage now persists across tabs', 'KabirKhanuja', 'gdg-website', '2026-03-09'],
	].map(([message, author, repo, date]) => ({
		message,
		author,
		repo,
		date,
		url: repoUrl(repo),
	})),
	contributors: (
		[
			['AdityaBhattacharya1', 25],
			['Haze10-stack', 24],
			['KabirKhanuja', 14],
			['manthanabc', 6],
			['Rachit-Ingole', 5],
		] as const
	).map(([name, count]) => ({
		name,
		count,
		url: `https://github.com/${name}`,
	})),
	contributorsPeriod: 'all',
}
