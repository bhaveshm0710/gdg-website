'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { lockScroll, scrollToElement, unlockScroll } from '@/lib/smoothScroll'
import { CTF_PAGE, ctf } from '@/data/ctf'
import { ctfAhead } from '@/lib/ctf'
import { useHideOnScroll } from '@/lib/useHideOnScroll'
import { InstallButton } from '@/components/PwaSetup'

const items = [
	{ label: 'Home', href: '#home' },
	{ label: 'Our Mission', href: '#mission' },
	...(ctfAhead() ? [{ label: ctf.title, href: CTF_PAGE }] : []),
	{ label: 'Events', href: '#events' },
	{ label: 'Projects', href: '#projects' },
	{ label: 'Team', href: '#team' },
	{ label: 'Arcade', href: '/arcade' },
	{ label: 'Newsletter', href: '/newsletter' },
	{ label: 'Boarding Pass', href: '/boarding-pass' },
	{ label: 'Join Us', href: '/join' },
	{ label: 'Contact', href: '#contact' },
]

/**
 * Menu for phones and tablets, which had none. The button slides away while
 * scrolling down, so it never sits on top of a heading.
 */
export function MobileMenu() {
	const [open, setOpen] = useState(false)
	const hidden = useHideOnScroll()
	const buttonRef = useRef<HTMLButtonElement>(null)

	useEffect(() => {
		if (!open) return
		lockScroll()
		const button = buttonRef.current
		const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
		const onResize = () => window.innerWidth >= 1024 && setOpen(false)
		window.addEventListener('keydown', onKey)
		window.addEventListener('resize', onResize)
		return () => {
			unlockScroll()
			window.removeEventListener('keydown', onKey)
			window.removeEventListener('resize', onResize)
			button?.focus({ preventScroll: true })
		}
	}, [open])

	const go = (e: React.MouseEvent, href: string) => {
		if (!href.startsWith('#')) return
		e.preventDefault()
		e.stopPropagation()
		setOpen(false)
		// wait until the page can scroll again
		setTimeout(() => scrollToElement(href), 60)
	}

	return (
		<div className="lg:hidden">
			<button
				ref={buttonRef}
				type="button"
				aria-label={open ? 'Close menu' : 'Open menu'}
				aria-expanded={open}
				onClick={() => setOpen(!open)}
				className={`fixed top-5 right-5 z-[80] px px-metal !fixed !px-3 transition-transform duration-300 ${
					hidden && !open ? '-translate-y-24' : ''
				}`}
			>
				{open ? 'Close' : 'Menu'}
			</button>

			<AnimatePresence>
				{open && (
					<motion.nav
						aria-label="Main menu"
						className="fixed inset-0 z-[70] bg-black/90 overflow-y-auto"
						data-lenis-prevent
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.2 }}
					>
						<div className="min-h-full flex flex-col justify-center px-8 py-20">
							<Image
								src="/gdg.png"
								alt="GDG"
								width={72}
								height={40}
								className="mb-6"
							/>
							{items.map((item, index) => (
								<motion.div
									key={item.label}
									initial={{ opacity: 0, x: 20 }}
									animate={{ opacity: 1, x: 0 }}
									transition={{
										delay: 0.04 * index,
										duration: 0.25,
									}}
								>
									<Link
										href={item.href}
										data-scroll="manual"
										onClick={(e) => go(e, item.href)}
										className="font-pixel block py-2 text-4xl text-white active:text-[#ffde59]"
									>
										{item.label}
									</Link>
								</motion.div>
							))}
							<InstallButton className="px mt-6 self-start" />
						</div>
					</motion.nav>
				)}
			</AnimatePresence>
		</div>
	)
}
