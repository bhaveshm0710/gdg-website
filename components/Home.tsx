"use client"
import { useState, useEffect, type ReactNode } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollToElement } from '@/lib/smoothScroll';
import SpaceLoader from '@/components/SpaceLoader';
import Galaxy from '@/components/Galaxy';
import { Hero } from '@/components/sections/Hero';
import { Mission } from '@/components/sections/Mission';
import { CtfPoster } from '@/components/sections/CtfPoster';
import { Events } from '@/components/sections/Events';
import { ProjectShowcase } from '@/components/sections/ProjectShowcase';
import { WeeklyTrivia } from '@/components/sections/WeeklyTrivia';
import { MobileMenu } from '@/components/MobileMenu';
import { AskGdg } from '@/components/AskGdg';
import { Astronaut } from '@/components/Astronaut';
import { SignalHunt } from '@/components/SignalHunt';
import { FinishWarmUp } from '@/components/WarmUp';
import { TeamSection } from '@/components/sections/TeamSection';
import { GallerySection } from '@/components/sections/GallerySection';
import { Newsletter } from '@/components/sections/Newsletter';
import { Footer } from '@/components/sections/Footer';

const HOME_LOADER_STORAGE_KEY = 'hasSeenLoader';

declare global {
  interface Window {
    __gdgCurrentPathname?: string;
    __gdgPreviousPathname?: string;
  }
}

/** The intro first, then the whole page. plainText lies behind the intro, see PlainHome.tsx. */
export function Home({ plainText }: { plainText: ReactNode }) {
  const [isLoading, setIsLoading] = useState(() => {
    // itll play the intro on full page loads, but skip it for clientside returns
    // to the homepage after it has already been seen in any tab
    if (typeof window !== 'undefined') {
      const isClientSideReturn =
        typeof window.__gdgCurrentPathname === 'string' &&
        window.__gdgCurrentPathname !== '/';

      if (!isClientSideReturn) {
        return true;
      }

      return !localStorage.getItem(HOME_LOADER_STORAGE_KEY);
    }

    return true;
  });

  useEffect(() => {
    // will mark that the intro has been seen for clientside navigations in any tab
    if (!isLoading && typeof window !== 'undefined') {
      localStorage.setItem(HOME_LOADER_STORAGE_KEY, 'true');
    }
  }, [isLoading]);

  useEffect(() => {
    // Links like /#events from another page: the section only exists once the intro is over
    if (isLoading || !window.location.hash) return;
    const hash = window.location.hash;
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
      const section = document.getElementById(hash.slice(1));
      if (section) scrollToElement(section, { immediate: true });
    }, 100);
    return () => clearTimeout(timer);
  }, [isLoading]);

  if (isLoading) {
    return (
      <>
        <SpaceLoader onComplete={() => setIsLoading(false)} duration={3500} />
        {plainText}
      </>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white relative">
      {/* Galaxy Background - Fixed position covering entire viewport */}
      <div className="fixed inset-0 w-full h-full z-0 pointer-events-none">
        <Galaxy
          mouseRepulsion={false}
          transparent={false}
          starSpeed={0.8}
          density={1}
          hueShift={140}
          speed={1.0}
          glowIntensity={0.3}
          twinkleIntensity={0.3}
          rotationSpeed={0.05}
        />
      </div>

      {/* Content - Positioned above the galaxy background */}
      <MobileMenu />
      <AskGdg />
      <Astronaut />
      <SignalHunt />
      <FinishWarmUp />
      <Hero />
      <div className="relative z-10">
        <Mission />
        <CtfPoster />
        <Events />
        <ProjectShowcase />
        <TeamSection />
        <GallerySection />
        <WeeklyTrivia />
        <Newsletter />
        <Footer />
      </div>
    </main>
  );
}
