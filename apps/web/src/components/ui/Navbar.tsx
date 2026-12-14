'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { ease } from './Reveal'

const links = [
  { label: 'Story',    href: '#story' },
  { label: 'Work',     href: '#work' },
  { label: 'Craft',    href: '#craft' },
  { label: 'Projects', href: '#projects' },
  { label: 'Say hi',   href: '#contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === 'dark')
    const fn = () => setScrolled(window.scrollY > 24)
    fn()
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    if (next) document.documentElement.dataset.theme = 'dark'
    else delete document.documentElement.dataset.theme
    try { localStorage.setItem('sk-theme', next ? 'dark' : 'light') } catch {}
  }

  return (
    <>
      <motion.nav
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease }}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? 'border-b border-line/10 bg-bg/80 backdrop-blur-md' : 'border-b border-transparent'
        }`}
      >
        <div className="wrap flex h-16 items-center justify-between">
          <a href="#" className="font-serif text-2xl leading-none" aria-label="Home">
            SK<span className="text-accent">.</span>
          </a>

          <div className="hidden items-center gap-8 md:flex">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="label link-underline pb-0.5 hover:text-ink transition-colors">
                {l.label}
              </a>
            ))}
            <button onClick={toggleTheme} aria-label="Toggle theme"
              className="grid h-8 w-8 place-items-center rounded-full border border-line/20 text-ink-2 transition-colors hover:border-ink hover:text-ink">
              {dark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>

          <div className="flex items-center gap-3 md:hidden">
            <button onClick={toggleTheme} aria-label="Toggle theme"
              className="grid h-8 w-8 place-items-center rounded-full border border-line/20 text-ink-2">
              {dark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            <button onClick={() => setOpen(!open)} className="label text-ink" aria-expanded={open}>
              {open ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease }}
            className="fixed inset-0 z-40 flex flex-col justify-center bg-bg md:hidden"
          >
            <div className="wrap flex flex-col gap-2">
              {links.map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.06, duration: 0.6, ease }}
                  className="display text-6xl"
                >
                  {l.label}
                  {i === links.length - 1 && <span className="text-accent">.</span>}
                </motion.a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
