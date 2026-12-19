import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'sonner'
import { SiteContentProvider } from '@/lib/content'

export const metadata: Metadata = {
  title: 'Sagar Kandel — Network & Systems Engineer',
  description:
    'Network and Systems Engineer in Sydney, Australia with 4.5+ years across MSP and VFX production infrastructure — L2/L3 routing (BGP/OSPF/EIGRP), virtualization, AWS/Azure/GCP, 802.1X/SIEM security, and render systems.',
  keywords: [
    'Sagar Kandel',
    'Network Engineer',
    'Systems Engineer',
    'Sydney',
    'Blockhead VFX',
    'BGP',
    'OSPF',
    'Cisco',
    'Fortinet NSE',
    'AWS Solutions Architect',
    'Hyper-V',
    'VMware ESXi',
    'Proxmox',
    'SIEM',
  ],
  authors: [{ name: 'Sagar Kandel' }],
  creator: 'Sagar Kandel',
  openGraph: {
    type: 'website',
    locale: 'en_AU',
    url: 'https://sagarkandel.com',
    title: 'Sagar Kandel — Network & Systems Engineer',
    description:
      'Designing resilient enterprise networks, virtualization clusters, and high-throughput VFX production systems in Sydney, Australia.',
    siteName: 'Sagar Kandel',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sagar Kandel — Network & Systems Engineer',
    description: 'Enterprise networking, virtualization, cloud & VFX infrastructure — Sydney, Australia.',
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
    <html lang="en" data-accent="cyan" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <SiteContentProvider>
          {children}
          <Toaster
            theme="dark"
            position="bottom-right"
            toastOptions={{
              style: {
                background: 'rgb(var(--panel))',
                border: '1px solid rgb(var(--line) / 0.14)',
                color: 'rgb(var(--ink))',
                fontFamily: 'var(--font-sans)',
              },
            }}
          />
        </SiteContentProvider>
      </body>
    </html>
  )
}
