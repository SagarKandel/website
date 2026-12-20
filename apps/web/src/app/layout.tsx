import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'sonner'
import { SiteContentProvider } from '@/lib/content'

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
    <html lang="en" data-accent="blue" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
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
