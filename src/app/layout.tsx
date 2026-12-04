import type { Metadata } from 'next';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/playfair-display/400.css';
import '@fontsource/playfair-display/600.css';
import '@fontsource/playfair-display/700.css';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'CRADR | Centre for Research in Alternative Dispute Resolution — NUSRL, Ranchi',
    template: '%s | NUSRL CRADR',
  },
  description:
    'Official institutional portal of the Centre for Research in Alternative Dispute Resolution (CRADR), National University of Study and Research in Law (NUSRL), Ranchi — legal scholarship, competitions, newsletters, and judgement digests.',
  keywords: [
    'NUSRL CRADR',
    'National University of Study and Research in Law Ranchi',
    'Alternative Dispute Resolution',
    'Arbitration Research India',
    'Mediation Competition NUSRL',
    'Judgement Digests ADR',
    'Legal Research Centre Ranchi',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    siteName: 'NUSRL CRADR',
    title: 'CRADR — Centre for Research in Alternative Dispute Resolution, NUSRL Ranchi',
    description:
      'Academic research, ADR competitions, newsletters, and judgement digests from NUSRL, Ranchi.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-white text-[#263442] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-[#102C46] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
