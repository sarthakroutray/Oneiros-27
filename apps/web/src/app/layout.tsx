import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Inter, Playfair_Display, Rajdhani, Rozha_One } from 'next/font/google';
import { DesertBackdrop } from '@/components/desert-backdrop';
import { AuroraLayer } from '@/components/fest-visuals';
import { CaravanRail } from '@/components/caravan-rail';
import { AudienceProvider } from '@/lib/audience-context';
import { IntroProvider } from '@/lib/intro-context';
import { IntroExperience } from '@/components/intro-experience';
import { AudienceOnboarding } from '@/components/audience-onboarding';
import { SoundToggle } from '@/components/sound-toggle';
import './globals.css';

const rozha = Rozha_One({ subsets: ['latin', 'devanagari'], weight: '400', variable: '--font-rozha', display: 'swap' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const rajdhani = Rajdhani({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-rajdhani', display: 'swap' });

export const metadata: Metadata = {
  title: 'Oneiros 2027 | Desert Festival · Manipal University Jaipur',
  description:
    'Oneiros 2027 — the Desert Festival of Manipal University Jaipur. Events, registrations, GHS stays, a live 3D campus map and personal gatepass.',
};

export const viewport: Viewport = { themeColor: '#0d0a14' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${rozha.variable} ${playfair.variable} ${inter.variable} ${rajdhani.variable}`}>
      <body className="min-h-screen bg-indigo font-sans text-desert-sand antialiased">
        <DesertBackdrop />
        <AuroraLayer />
        <IntroProvider>
          <AudienceProvider>
            <IntroExperience />
            <CaravanRail />
            <AudienceOnboarding />
            <SoundToggle />
            <main className="relative min-h-screen pb-24 pt-28 lg:pt-0 lg:pl-56">{children}</main>
          </AudienceProvider>
        </IntroProvider>
      </body>
    </html>
  );
}