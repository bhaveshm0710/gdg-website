'use client'

import { Signal } from '@/components/Signal'
import { useState } from 'react'
import Image from 'next/image'
import { Linkedin } from 'lucide-react'
import { coreTeam, groupByDomain, type TeamMember } from '@/data/team'
import { cn } from '@/lib/utils'

function LinkedInLink({ member }: { member: { name: string; linkedin?: string } }) {
	if (!member.linkedin) return null
	return (
		<a
			href={member.linkedin}
			target="_blank"
			rel="noopener noreferrer"
			aria-label={`${member.name} on LinkedIn`}
			onClick={(e) => e.stopPropagation()}
			className="relative z-30 w-9 h-9 flex-shrink-0 rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center transition-all duration-300 hover:bg-white/20 hover:border-white/40 hover:-translate-y-1 hover:scale-110 hover:text-[#4a9ae8] hover:shadow-lg hover:shadow-white/20"
		>
			<Linkedin className="w-4 h-4" />
		</a>
	)
}

/** The same card the team carousel had, now in a grid. */
function MemberCard({ member, number }: { member: TeamMember; number: number }) {
	// phones have no hover, so a tap swaps the photo
	const [active, setActive] = useState(false)
	const special = Boolean(member.hoverImage)

	return (
		<div
			onClick={() => {
				if (special && window.innerWidth < 768) setActive(!active)
			}}
			className={cn(
				'relative w-full max-w-[380px] h-[500px] bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl overflow-hidden transition-all duration-300 hover:-translate-y-3 hover:border-white/40 hover:bg-white/15 hover:shadow-2xl hover:shadow-white/10 group',
				special &&
					'hover:shadow-blue-500/40 hover:border-blue-400/60',
				active &&
					'-translate-y-3 bg-white/15 shadow-2xl shadow-blue-500/40 border-blue-400/60',
			)}
		>
			{/* Number */}
			<div className="absolute top-6 right-6 z-30">
				<span className="text-6xl font-bold text-white/20 group-hover:text-white/40 transition-colors">
					{String(number).padStart(2, '0')}
				</span>
			</div>

			{/* Image */}
			<div className="relative h-[260px] overflow-hidden">
				<Image
					src={member.image}
					alt={`${member.name}, ${member.role} at GDG VIT Pune`}
					fill
					className={cn(
						'object-cover transition-all duration-500 group-hover:scale-110',
						special && 'group-hover:opacity-0',
						active && 'opacity-0 scale-110',
					)}
				/>
				{member.hoverImage && (
					<Image
						src={member.hoverImage}
						alt=""
						fill
						className={cn(
							'object-cover transition-all duration-500 opacity-0 group-hover:opacity-100 group-hover:scale-110',
							active && 'opacity-100 scale-110',
						)}
					/>
				)}
				<div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
			</div>

			{/* Content */}
			<div className="p-8 flex flex-col h-60 relative z-20">
				<h3
					className={cn(
						'text-2xl font-bold mb-2 text-white transition-all duration-300',
						special &&
							'group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-sky-400 group-hover:via-blue-500 group-hover:to-indigo-500 group-hover:drop-shadow-[0_0_8px_rgba(59,130,246,0.35)]',
					)}
				>
					{member.name}
				</h3>
				<p className="text-sm uppercase tracking-wider text-white/80 mb-4">
					{member.role}
				</p>
				{member.intro && (
					<p className="text-white/60 text-sm line-clamp-2">
						{member.intro}
					</p>
				)}
				<div className="mt-auto flex items-end justify-between">
					<div className="h-1 w-12 bg-white/30 rounded-full group-hover:w-24 transition-all" />
					<LinkedInLink member={member} />
				</div>
			</div>
		</div>
	)
}

export function TeamSection() {
	const groups = groupByDomain(coreTeam.members).map((group, index, all) => ({
		...group,
		// numbering runs on across the groups, like the old carousel
		firstNumber:
			1 +
			all
				.slice(0, index)
				.reduce((total, previous) => total + previous.members.length, 0),
	}))

	return (
		<section id="team" className="relative py-24 px-4">
			<Signal id="team" className="left-[12%] bottom-6" />
			<div className="max-w-7xl mx-auto">
				<h2 className="text-4xl md:text-6xl font-bold text-center text-white">
					Meet Our Team
				</h2>
				<p className="text-center text-white/70 mt-4 text-lg">
					The brilliant minds behind our success
				</p>

				{groups.map(({ domain, title, members, firstNumber }) => (
					<div key={domain} className="mt-14">
						<h3 className="text-center text-sm font-bold uppercase tracking-widest text-white/60 mb-8">
							{title} {coreTeam.term}
						</h3>
						<div className="flex flex-wrap justify-center gap-8">
							{members.map((member, index) => (
								<MemberCard
									key={member.name}
									member={member}
									number={firstNumber + index}
								/>
							))}
						</div>
					</div>
				))}
			</div>
		</section>
	)
}
