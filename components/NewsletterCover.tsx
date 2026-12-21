/* eslint-disable @next/next/no-img-element */
'use client'

import { useState } from 'react'
import Image from 'next/image'
import { getCoverUrl, type Newsletter } from '@/data/newsletters'

/** The real first page of the PDF. Weekly issues have no PDF, so they get a drawn one. */
export function NewsletterCover({ issue }: { issue: Newsletter }) {
	const [broken, setBroken] = useState(false)
	const src = issue.driveLink && !broken ? getCoverUrl(issue.driveLink) : null

	return (
		<div className="relative aspect-[1/1.414] w-full overflow-hidden border-4 border-black bg-white">
			{src ? (
				<img
					src={src}
					alt={`First page of ${issue.edition}`}
					referrerPolicy="no-referrer"
					onError={() => setBroken(true)}
					className="h-full w-full object-cover"
				/>
			) : (
				<div className="paper flex h-full flex-col gap-6">
					<div className="tiles" />
					<div className="flex-1 px-4">
						<Image src="/gdg.png" alt="" width={70} height={38} />
						<p className="font-pixel mt-3 text-4xl leading-none text-black">
							{issue.title}
						</p>
						<p className="font-pixel mt-2 text-2xl text-[#4f6dff]">
							{issue.date}
						</p>
					</div>
					<div className="tiles" />
				</div>
			)}
		</div>
	)
}
