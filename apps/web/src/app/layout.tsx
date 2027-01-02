import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Inter, Playfair_Display, Rajdhani, Rozha_One } from 'next/font/google';
import { DesertWorld } from '@/components/desert-world';
import { CursorLantern } from '@/components/kinetic';
import { CaravanRail } from '@/components/caravan-rail';
import { AudienceProvider } from '@/lib/audience-context';
import { IntroProvider } from '@/lib/intro-context';
import { IntroExperience } from '@/components/intro-experience';
import { AudienceOnboarding } from '@/components/audience-onboarding';
import './globals.css';

const rozha = Rozha_One({ subsets: ['latin', 'devanagari'], weight: '400', variable: '--font-rozha', display: 'swap' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const rajdhani = Rajdhani({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-rajdhani', display: 'swap' });

export const metadata: Metadata = {
  title: 'Oneiros 2027 · Manipal University Jaipur',
  description: 'Oneiros 2027 - Cultural Fest of Manipal University Jaipur',
};

export const viewport: Viewport = { themeColor: '#141018' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${rozha.variable} ${playfair.variable} ${inter.variable} ${rajdhani.variable}`}>
      <body className="min-h-screen bg-ink font-sans text-desert-sand antialiased">
        <DesertWorld />
        <CursorLantern />
        <IntroProvider>
          <AudienceProvider>
            <IntroExperience />
            <CaravanRail />
            <AudienceOnboarding />
            <main className="relative min-h-screen pt-28 lg:pt-0 lg:pl-[264px]">{children}</main>
          </AudienceProvider>
        </IntroProvider>
      </body>
    </html>
  );
}