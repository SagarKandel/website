import type { Metadata } from 'next'
import { Inter, Instrument_Serif, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { Toaster } from 'sonner'

const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' })
const serif = Instrument_Serif({ subsets: ['latin'], variable: '--font-serif', display: 'swap', weight: '400', style: ['normal', 'italic'] })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap', weight: ['400', '500'] })

export const metadata: Metadata = {
  title: 'Sagar Kandel — Network & Systems Engineer',
  description:
    'From Nepal, living in Sydney. Senior Network & Systems Engineer at Blockhead VFX — 100G networking, dark fibre, BGP, Proxmox, self-hosted AI.',
  keywords: ['Sagar Kandel', 'Network Engineer', 'Systems Engineer', 'AWS', 'BGP', 'Fortigate', 'Proxmox', 'Dark Fibre', 'Sydney', 'Nepal', 'Blockhead VFX'],
  authors: [{ name: 'Sagar Kandel' }],
  creator: 'Sagar Kandel',
  openGraph: {
    type: 'website', locale: 'en_AU', url: 'https://sagarkandel.com',
    title: 'Sagar Kandel — from Nepal, building networks in Sydney',
    description: 'Senior Network & Systems Engineer at Blockhead VFX',
    siteName: 'Sagar Kandel',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sagar Kandel — Network & Systems Engineer',
    description: 'From Nepal, building networks in Sydney',
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
  metadataBase: new URL('https://sagarkandel.com'),
}

const themeInit = `try{if(localStorage.getItem('sk-theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>
        {children}
        <Toaster
          toastOptions={{
            style: { background: 'rgb(var(--paper))', border: '1px solid rgb(var(--line) / 0.15)', color: 'rgb(var(--ink))', fontFamily: 'var(--font-sans)' },
          }}
        />
      </body>
    </html>
  )
}
