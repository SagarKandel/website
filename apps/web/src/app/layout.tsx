import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { Toaster } from 'sonner'
import { SiteContentProvider } from '@/lib/content'

const inter = localFont({
  src: [
    { path: './fonts/inter-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/inter-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/inter-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-inter',
  display: 'swap',
  preload: true,
})

const jetbrainsMono = localFont({
  src: [
    { path: './fonts/jetbrains-mono-latin-400-normal.woff2', weight: '400', style: 'normal' },
  ],
  variable: '--font-jetbrains-mono',
  display: 'swap',
  preload: false,
})

export const metadata: Metadata = {
  title: 'Sagar Kandel — Network & Systems Engineer',
  description:
    'Network and Systems Engineer in Sydney, Australia with 6+ years of experience — L2/L3 routing (BGP/OSPF/EIGRP), AWS Direct Connect (Equinix SY4), multi-region VPC & Transit Gateway, FortiGate, Proxmox HA, TrueNAS ZFS, and Wazuh SIEM.',
  keywords: [
    'Sagar Kandel',
    'Network Engineer',
    'Systems Engineer',
    'Infrastructure Engineer',
    'Sydney',
    'Blockhead VFX',
    'AWS Direct Connect',
    'AWS Transit Gateway',
    'BGP',
    'OSPF',
    'Cisco',
    'FortiGate',
    'Proxmox',
    'TrueNAS ZFS',
    'Wazuh SIEM',
  ],
  authors: [{ name: 'Sagar Kandel' }],
  creator: 'Sagar Kandel',
  openGraph: {
    type: 'website',
    locale: 'en_AU',
    url: 'https://sagarkandel.com',
    title: 'Sagar Kandel — Network & Systems Engineer',
    description:
      'Building resilient enterprise networks, multi-region AWS cloud render fabrics, and high-availability systems in Sydney, Australia.',
    siteName: 'Sagar Kandel',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sagar Kandel — Network & Systems Engineer',
    description: 'Enterprise networking, AWS cloud, FortiGate security & Proxmox infrastructure — Sydney, Australia.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  metadataBase: new URL('https://sagarkandel.com'),
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-accent="blue"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <SiteContentProvider>
          {children}
          <Toaster
            theme="light"
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#FFFFFF',
                border: '1px solid rgba(0, 0, 0, 0.08)',
                color: '#1D1D1F',
                borderRadius: '14px',
                boxShadow: '0 10px 30px -10px rgba(0,0,0,0.12)',
                fontFamily: 'var(--font-sans)',
              },
            }}
          />
        </SiteContentProvider>
      </body>
    </html>
  )
}
