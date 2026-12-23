'use client'

import { Signal } from '@/components/Signal'
import { useEffect, useRef, useState } from 'react'
import { Monitor } from '@/components/pixel'
import { projects } from '@/data/projects'
import { GITHUB_ORG, type GithubActivity } from '@/lib/github'
import { useOnScreen } from '@/lib/useOnScreen'

const shortDate = (iso: string) =>
	new Intl.DateTimeFormat('en-IN', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		timeZone: 'Asia/Kolkata',
	}).format(new Date(iso))

export function ProjectShowcase() {
	const sectionRef = useRef<HTMLElement>(null)
	const near = useOnScreen(sectionRef, { rootMargin: '600px' })
	const [activity, setActivity] = useState<GithubActivity | null>(null)
	const requested = useRef(false)

	useEffect(() => {
		if (!near || requested.current) return
		requested.current = true
		fetch('/api/github')
			.then((response) => response.json())
			.then(setActivity)
			.catch(() => {})
	}, [near])

	return (
		<section id="projects" ref={sectionRef} className="relative py-24 px-4">
			<Signal id="projects" className="left-[14%] top-6" />
			<div className="max-w-6xl mx-auto">
				<h2 className="text-4xl md:text-6xl font-bold text-center text-white">
					Built by GDG
				</h2>

				<ul className="font-print mt-12 grid gap-x-14 gap-y-10 md:grid-cols-2">
					{projects.map((project) => (
						<li key={project.name} className="min-w-0">
							<h3 className="font-pixel text-4xl text-white">
								{project.name}
							</h3>
							<p className="mt-2 text-lg leading-relaxed text-white/85">
								{project.description}
								{project.tech.length > 1 &&
									` Made with ${project.tech.join(', ')}.`}
							</p>
							<div className="mt-4 flex flex-wrap gap-4">
								<a
									href={project.github}
									target="_blank"
									rel="noopener noreferrer"
									className="px px-white"
								>
									See the code
								</a>
								{project.demo && (
									<a
										href={project.demo}
										target="_blank"
										rel="noopener noreferrer"
										className="px px-blue"
									>
										Open it
									</a>
								)}
							</div>
						</li>
					))}
				</ul>

				{/* Live from GitHub. The height is reserved so nothing jumps when it loads. */}
				<div className="mt-14">
					<Monitor className="min-h-[420px] p-5 sm:p-8 font-mono text-sm sm:text-base">
						<p className="text-white">
							&gt; git log, github.com/{GITHUB_ORG}
						</p>
						<ul className="mt-4 space-y-3">
							{activity?.commits.map((commit) => (
								<li key={commit.url + commit.date} className="min-w-0">
									<a
										href={commit.url}
										target="_blank"
										rel="noopener noreferrer"
										className="block hover:bg-[#98ac97] hover:text-black"
									>
										<span className="block truncate">{commit.message}</span>
										<span className="block text-xs sm:text-sm opacity-75">
											{commit.author}, {commit.repo}, {shortDate(commit.date)}
										</span>
									</a>
								</li>
							))}
						</ul>
						<p className="mt-8 text-white">
							&gt; most commits
							{activity?.contributorsPeriod === 'month' && ' this month'}
						</p>
						<ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
							{activity?.contributors.map((person) => (
								<li key={person.name}>
									<a
										href={person.url}
										target="_blank"
										rel="noopener noreferrer"
										className="hover:underline"
									>
										{person.name} ({person.count})
									</a>
								</li>
							))}
						</ul>
					</Monitor>
				</div>
			</div>
		</section>
	)
}
