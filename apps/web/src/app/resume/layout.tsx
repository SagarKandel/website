import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Résumé — Sagar Kandel | Network & Systems Engineer (Sydney)',
  description:
    'Interactive résumé and career summary of Sagar Kandel — Network & Systems Engineer in Sydney, Australia with 6+ years of experience across enterprise networking, AWS Direct Connect, Proxmox HA, FortiGate, and Wazuh SIEM.',
  alternates: {
    canonical: 'https://sagarkandel.com/resume/',
  },
  openGraph: {
    type: 'profile',
    url: 'https://sagarkandel.com/resume/',
    title: 'Résumé — Sagar Kandel | Network & Systems Engineer',
    description:
      'Download or view the résumé of Sagar Kandel — Network & Systems Engineer in Sydney, Australia.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Sagar Kandel — Network & Systems Engineer Résumé',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Résumé — Sagar Kandel | Network & Systems Engineer',
    description:
      'Network & Systems Engineer in Sydney, Australia — 6+ years in enterprise networking, AWS cloud & hybrid systems.',
    images: ['/og-image.png'],
  },
}

export default function ResumeLayout({ children }: { children: React.ReactNode }) {
  return children
}
