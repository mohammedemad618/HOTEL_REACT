import type { Metadata } from 'next';
import { Cairo, Inter } from 'next/font/google';
import './globals.css';
import Providers from '@/components/Providers';
import BrandAtmosphere from '@/components/BrandAtmosphere';

const bodyFont = Inter({
  variable: '--font-body',
  subsets: ['latin'],
  display: 'swap',
});

const displayFont = Inter({
  variable: '--font-display',
  subsets: ['latin'],
  display: 'swap',
});

const arabicFont = Cairo({
  variable: '--font-body-ar',
  subsets: ['arabic'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'NIURA Hospitality Suite',
  description: 'Operations console for modern hospitality teams by NIURA.',
  themeColor: '#262148',
  manifest: '/site.webmanifest',
  icons: {
    icon: '/favicon.svg',
    apple: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${bodyFont.variable} ${displayFont.variable} ${arabicFont.variable} antialiased`}
      >
        <BrandAtmosphere />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
