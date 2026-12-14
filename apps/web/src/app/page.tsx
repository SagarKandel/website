'use client'

import Navbar from '@/components/ui/Navbar'
import SmoothScroll from '@/components/ui/SmoothScroll'
import HeroSection from '@/components/sections/HeroSection'
import Marquee from '@/components/sections/Marquee'
import StorySection from '@/components/sections/StorySection'
import ExperienceSection from '@/components/sections/ExperienceSection'
import SkillsSection from '@/components/sections/SkillsSection'
import ProjectsSection from '@/components/sections/ProjectsSection'
import ContactSection from '@/components/sections/ContactSection'
import Footer from '@/components/ui/Footer'
import AnalyticsTracker from '@/components/ui/AnalyticsTracker'

export default function Home() {
  return (
    <>
      <AnalyticsTracker />
      <SmoothScroll />
      <Navbar />
      <main>
        <HeroSection />
        <Marquee />
        <StorySection />
        <ExperienceSection />
        <SkillsSection />
        <ProjectsSection />
        <ContactSection />
      </main>
      <Footer />
      <a
        href="#contact"
        className="fixed bottom-5 left-5 z-40 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-bg shadow-[3px_3px_0_rgb(var(--accent))] transition-transform duration-300 hover:-translate-y-0.5"
      >
        Say hi
      </a>
    </>
  )
}
