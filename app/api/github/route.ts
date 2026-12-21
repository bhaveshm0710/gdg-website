import { NextResponse } from 'next/server'
import { GITHUB_ORG, savedActivity, type GithubActivity } from '@/lib/github'

// GitHub allows 60 anonymous calls an hour, so one answer is shared by everyone for 30 minutes.
export const revalidate = 1800

type Repo = { name: string }
type Commit = {
	html_url: string
	commit: { message: string; author: { name: string; date: string } }
	author: { login: string; html_url: string } | null
}
type Contributor = { login: string; html_url: string; contributions: number }

async function github<T>(path: string): Promise<T> {
	const token = process.env.GITHUB_TOKEN
	const response = await fetch(`https://api.github.com${path}`, {
		headers: {
			Accept: 'application/vnd.github+json',
			...(token && { Authorization: `Bearer ${token}` }),
		},
		signal: AbortSignal.timeout(6000),
		next: { revalidate },
	})
	if (!response.ok) throw new Error(`GitHub ${response.status} for ${path}`)
	return response.json()
}

async function loadActivity(): Promise<GithubActivity> {
	const repos = await github<Repo[]>(
		`/orgs/${GITHUB_ORG}/repos?sort=pushed&per_page=5`,
	)
	const perRepo = await Promise.all(
		repos.map(async ({ name }) => ({
			repo: name,
			commits: await github<Commit[]>(
				`/repos/${GITHUB_ORG}/${name}/commits?per_page=30`,
			),
		})),
	)
	const commits = perRepo
		.flatMap(({ repo, commits }) => commits.map((c) => ({ ...c, repo })))
		.filter((c) => !c.commit.message.startsWith('Merge '))
		.sort((a, b) =>
			b.commit.author.date.localeCompare(a.commit.author.date),
		)

	const month = new Date().toISOString().slice(0, 7)
	const thisMonth = commits.filter((c) =>
		c.commit.author.date.startsWith(month),
	)
	const totals = new Map<string, { count: number; url: string }>()
	const add = (name: string, url: string, count: number) => {
		const person = totals.get(name) ?? { count: 0, url }
		person.count += count
		totals.set(name, person)
	}

	if (thisMonth.length) {
		for (const c of thisMonth)
			if (c.author) add(c.author.login, c.author.html_url, 1)
	} else {
		const lists = await Promise.all(
			repos.map(({ name }) =>
				github<Contributor[]>(
					`/repos/${GITHUB_ORG}/${name}/contributors?per_page=10`,
				),
			),
		)
		for (const person of lists.flat())
			add(person.login, person.html_url, person.contributions)
	}

	return {
		live: true,
		commits: commits.slice(0, 5).map((c) => ({
			message: c.commit.message.split('\n')[0],
			author: c.author?.login ?? c.commit.author.name,
			repo: c.repo,
			date: c.commit.author.date,
			url: c.html_url,
		})),
		contributors: [...totals]
			.map(([name, { count, url }]) => ({ name, count, url }))
			.sort((a, b) => b.count - a.count)
			.slice(0, 5),
		contributorsPeriod: thisMonth.length ? 'month' : 'all',
	}
}

export async function GET() {
	try {
		return NextResponse.json(await loadActivity())
	} catch (error) {
		console.error('GitHub wall:', error)
		return NextResponse.json(savedActivity)
	}
}
