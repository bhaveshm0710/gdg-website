'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import ExpandableNavbar from '@/components/RollingExpandableNavbar2';
import { ArcadeMachine } from '@/components/ArcadeMachine';
import { BlackHole } from '@/components/BlackHole';
import { CtfTeaser } from '@/components/sections/CtfPoster';
import { scrambleIn } from '@/lib/scramble';
import { NewsletterBanner } from '@/components/NewsletterBanner';
import { useOnScreen } from '@/lib/useOnScreen';
import { COLLEGE } from '@/lib/site';

const TITLE = 'Google Developer Groups';
const TAGLINE = 'Learn. Build. Innovate.';

export function Hero() {
    const gdgRef = useRef<HTMLSpanElement>(null);
    const vitRef = useRef<HTMLSpanElement>(null);
    const taglineRef = useRef<HTMLSpanElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const videoOnScreen = useOnScreen(videoRef, { initial: true });
    const titleRef = useRef<HTMLDivElement>(null);
    const titleOnScreen = useOnScreen(titleRef, { initial: true, rootMargin: '0px' });
    // The hero only mounts in the browser, after the intro
    const [videoSrc] = useState(() =>
        typeof window !== 'undefined' &&
        window.matchMedia('(max-width: 767px)').matches
            ? '/media/hero-720.mp4'
            : '/media/hero-1080.mp4'
    );

    // Nobody sees the video once it is scrolled away, so stop decoding it
    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
        if (videoOnScreen) video.play().catch(() => {});
        else video.pause();
    }, [videoOnScreen]);

    useEffect(() => {
        const tweens = [
            scrambleIn(gdgRef.current, 0.5, 2.5, {
                text: TITLE,
                chars: "01XOGDL",
                revealDelay: 0.5,
                speed: 0.2
            }),
            scrambleIn(vitRef.current, 2, 2.5, {
                text: COLLEGE,
                chars: "!@#$%^&*",
                revealDelay: 0.7,
                speed: 0.2
            }),
            scrambleIn(taglineRef.current, 3.5, 2, {
                text: TAGLINE,
                chars: "._-+=",
                revealDelay: 0.6,
                speed: 0.2
            }),
        ];
        return () => tweens.forEach((tween) => tween?.kill());
    }, []);

    return (
        <section id="home" className="relative h-screen w-full flex items-center overflow-hidden">
            <ExpandableNavbar showName={titleOnScreen} />
            
            {/* Arcade and newsletter, side by side - top right on laptops. They arrive once the title has
                settled, and get smaller when it is scrolled away, so they stay clear of the sections below. */}
            <div data-live={videoOnScreen} data-docked={!titleOnScreen} className="signs top-corner absolute top-6 left-4 lg:left-auto lg:fixed lg:right-3 xl:right-6 z-50 flex items-start gap-3 xl:gap-5">
                <motion.div
                    className="-mt-3"
                    initial={{ opacity: 0, y: -100 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 4.3, duration: 0.6, ease: [0.34, 1.56, 0.64, 1], opacity: { delay: 4.3, duration: 0.1 } }}
                >
                    <ArcadeMachine />
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, x: -140, y: -100 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{ delay: 3.8, duration: 0.9, ease: [0.16, 1, 0.3, 1], opacity: { delay: 3.8, duration: 0.1 } }}
                >
                    <NewsletterBanner />
                </motion.div>
            </div>

            <div className="absolute inset-0 z-0 w-full h-full">
                <video
                    ref={videoRef}
                    src={videoSrc}
                    poster="/media/hero-poster.jpg"
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover object-center md:object-[20%_center] lg:object-left opacity-70 md:opacity-100"
                />

                <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/50 to-black md:from-transparent" />
            </div>

            <BlackHole />

            <div className="hero-leave relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12 flex justify-center md:justify-end pointer-events-none">
                <div ref={titleRef} className="hero-title text-center md:text-right max-w-2xl min-[1400px]:translate-x-12 md:-translate-y-10">
                    <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-bold tracking-tighter mb-4 md:mb-6 drop-shadow-2xl">
                        <span className="sr-only">{TITLE}</span>
                        <span
                            ref={gdgRef}
                            aria-hidden="true"
                            className="scramble bg-clip-text text-transparent bg-gradient-to-br from-gray-100 to-gray-500"
                        />
                    </h1>

                    <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-300 font-medium tracking-wide mb-3 md:mb-4">
                        <span className="sr-only">{COLLEGE}</span>
                        <span ref={vitRef} aria-hidden="true" className="scramble" />
                    </p>

                    <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-400 font-light tracking-wider">
                        <span className="sr-only">{TAGLINE}</span>
                        <span ref={taglineRef} aria-hidden="true" className="scramble" />
                    </p>
                </div>
            </div>

            <CtfTeaser />

            <div className="hidden lg:block absolute bottom-8 left-1/2 -translate-x-1/2 z-10 text-white/40 text-sm tracking-wider animate-pulse pointer-events-none">
                SCROLL TO EXPLORE ↓
            </div>
        </section>
    );
}