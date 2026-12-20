'use client'

import Navbar from '@/components/ui/Navbar'
import SmoothScroll from '@/components/ui/SmoothScroll'
import AnalyticsTracker from '@/components/ui/AnalyticsTracker'
import BackToTop from '@/components/ui/BackToTop'
import HeroSection from '@/components/sections/HeroSection'
import Marquee from '@/components/sections/Marquee'
import SkillsSection from '@/components/sections/SkillsSection'
import AboutSection from '@/components/sections/AboutSection'
import ExperienceSection from '@/components/sections/ExperienceSection'
import ProjectsSection from '@/components/sections/ProjectsSection'
import CredentialsSection from '@/components/sections/CredentialsSection'
import BeyondSection from '@/components/sections/BeyondSection'
import ContactSection from '@/components/sections/ContactSection'
import Footer from '@/components/ui/Footer'
import { useSettings } from '@/lib/content'

export default function Home() {
  const s = useSettings()

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <AnalyticsTracker />
      <SmoothScroll />
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <HeroSection />
        {s.show_marquee !== 'false' && <Marquee />}
        {s.show_skills !== 'false' && <SkillsSection />}
        {s.show_about !== 'false' && <AboutSection />}
        {s.show_experience !== 'false' && <ExperienceSection />}
        {s.show_projects !== 'false' && <ProjectsSection />}
        {(s.show_certifications !== 'false' || s.show_education !== 'false') && (
          <CredentialsSection />
        )}
        {s.show_beyond !== 'false' && <BeyondSection />}
        {s.show_contact !== 'false' && <ContactSection />}
      </main>
      <Footer />
      <BackToTop />
    </>
  )
}
