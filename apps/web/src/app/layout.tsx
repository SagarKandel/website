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

const SITE_URL = 'https://sagarkandel.com'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Sagar Kandel — Network & Systems Engineer | Sydney, Australia',
  description:
    'Network & Systems Engineer in Sydney, Australia with 6+ years of experience designing, implementing and operating enterprise L2/L3 networking, AWS Direct Connect, hybrid cloud infrastructure, Proxmox HA, FortiGate, and Wazuh SIEM.',
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  keywords: [
    'Sagar Kandel',
    'Network Engineer Sydney',
    'Systems Engineer Sydney',
    'Network and Systems Engineer Australia',
    'AWS Infrastructure Engineer',
    'Cloud Infrastructure Engineer',
    'Enterprise Networking',
    'Infrastructure Engineer',
    'AWS Direct Connect',
    'FortiGate',
    'Proxmox HA',
    'TrueNAS ZFS',
  ],
  authors: [{ name: 'Sagar Kandel', url: `${SITE_URL}/` }],
  creator: 'Sagar Kandel',
  openGraph: {
    type: 'website',
    locale: 'en_AU',
    url: `${SITE_URL}/`,
    title: 'Sagar Kandel — Network & Systems Engineer | Sydney, Australia',
    description:
      'Engineering reliable enterprise networks, AWS hybrid cloud infrastructure, virtualisation, and security operations in Sydney, Australia.',
    siteName: 'Sagar Kandel',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Sagar Kandel — Network & Systems Engineer in Sydney, Australia',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sagar Kandel — Network & Systems Engineer | Sydney, Australia',
    description:
      'Enterprise networking, AWS cloud infrastructure, Proxmox HA, FortiGate & systems operations — Sydney, Australia.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
}

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: 'Sagar Kandel — Network & Systems Engineer',
      description:
        'Personal engineering portfolio of Sagar Kandel, Network & Systems Engineer based in Sydney, Australia.',
      inLanguage: 'en-AU',
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: 'Sagar Kandel',
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/images/sagar-profile-800.webp`,
      jobTitle: 'Network & Systems Engineer',
      description:
        'Network & Systems Engineer based in Sydney, Australia with 6+ years of experience in enterprise networking, AWS hybrid cloud infrastructure, virtualisation, security and IT operations.',
      worksFor: {
        '@type': 'Organization',
        name: 'Blockhead VFX Pty Ltd',
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Sydney',
        addressRegion: 'NSW',
        addressCountry: 'AU',
      },
      alumniOf: [
        { '@type': 'CollegeOrUniversity', name: 'Victoria University' },
        { '@type': 'EducationalOrganization', name: 'TAFE NSW' },
        { '@type': 'EducationalOrganization', name: 'Performance Education' },
      ],
      memberOf: {
        '@type': 'Organization',
        name: 'Australian Computer Society (ACS)',
      },
      sameAs: [
        'https://www.linkedin.com/in/sagar-kandel4742',
        'https://github.com/SagarKandel',
      ],
      knowsAbout: [
        'Enterprise Networking',
        'BGP',
        'OSPF',
        'EIGRP',
        'FortiGate',
        'AWS Direct Connect',
        'AWS Transit Gateway',
        'Amazon FSx',
        'Proxmox VE',
        'TrueNAS ZFS',
        'Active Directory',
        'Microsoft Entra ID',
        '802.1X',
        'Wazuh SIEM',
        'NetBox',
        'LibreNMS',
      ],
    },
    {
      '@type': 'ProfilePage',
      '@id': `${SITE_URL}/#profilepage`,
      url: `${SITE_URL}/`,
      name: 'Sagar Kandel — Network & Systems Engineer',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      mainEntity: { '@id': `${SITE_URL}/#person` },
    },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-accent="emerald"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <SiteContentProvider>
          {children}
          <Toaster
            theme="dark"
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#14181E',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#F3F5F7',
                borderRadius: '12px',
                boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
                fontFamily: 'var(--font-sans)',
              },
            }}
          />
        </SiteContentProvider>
      </body>
    </html>
  )
}
