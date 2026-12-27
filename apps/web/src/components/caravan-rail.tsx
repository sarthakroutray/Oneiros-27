'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { CA_PORTAL_URL, FEST_INFO, type AudienceType } from '@oneiros/shared';
import { useAudience } from '@/lib/audience-context';
import { useIntro } from '@/lib/intro-context';
import { AudienceToggle } from './audience-toggle';

export function CamelIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 28" className={className} fill="currentColor" aria-hidden="true">
      <path d="M4 21c0-3 2-5 4-5 1-3 3-4 5-4 2 0 3 1 4 3 1-2 3-3 5-3 2 0 4 2 4 4 2 0 3 2 3 4l-1 3h-2l-1-2h-2l-1 3h-2l-1-3h-5l-1 3h-2l-1-3h-2l-1 2H4l-1-3z" />
      <path d="M28 20c1-2 2-4 4-5l2 0 0 2-2 1-1 3z" />
    </svg>
  );
}

function StopIcon({ kind, className = '' }: { kind: string; className?: string }) {
  const p = { className, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, viewBox: '0 0 24 24', 'aria-hidden': true };
  if (kind === 'start') return <svg {...p}><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></svg>;
  if (kind === 'events') return <svg {...p}><path d="M12 4l8 14H4l8-14z" /><path d="M12 18v-5" /></svg>;
  if (kind === 'map') return <svg {...p}><path d="M4 20V10l3-2 3 2v10M14 20V10l3-2 3 2v10M10 20v-6h4v6M2 20h20" /></svg>;
  if (kind === 'stay') return <svg {...p}><path d="M3 18v-8m0 4h18v4m-18-4v-2a2 2 0 0 1 2-2h6v4m4 0h6a2 2 0 0 1 2 2" /><circle cx="7" cy="10" r="1.5" /></svg>;
  if (kind === 'caravan') return <svg {...p}><path d="M4 17c0-2 1.5-3.5 3-3.5.8-2 2.2-3 3.8-3 1.4 0 2.4.8 3 2 .8-1.4 2-2 3.4-2 1.6 0 2.8 1.2 2.8 3 1.4 0 2 .8 2 2.5l-.6 2h-1.6l-.6-1.4h-1.4l-.6 2h-1.6l-.6-2h-4l-.6 2h-1.6l-.6-2H6l-.6 1.4H4l-.6-2z" /></svg>;
  return <svg {...p}><path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3z" /><path d="M9.5 12l2 2 3.5-4" /></svg>;
}

function BrandMark({ compact = false }: { compact?: boolean }) {
  const box = compact ? 'h-10 w-10' : 'h-12 w-12';
  const img = compact ? 'h-6 w-6' : 'h-7 w-7';
  return (
    <span className={`relative grid ${box} shrink-0 place-items-center`} aria-hidden="true">
      <span className="absolute inset-0 animate-breathe rounded-full bg-marigold/25 blur-md transition-colors duration-300 group-hover:bg-marigold/45" />
      <span className="absolute inset-0 animate-rangoli-slow rounded-full border border-dashed border-saffron/50 transition-colors duration-300 group-hover:border-saffron" />
      <span className="absolute inset-1 animate-rangoli-rev rounded-full border border-dotted border-pinkcity/40 transition-colors duration-300 group-hover:border-pinkcity/80" />
      <span className="absolute inset-0 animate-rangoli-slow">
        <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-saffron shadow-[0_0_8px_2px_rgba(233,196,106,0.7)]" />
      </span>
      <Image src="/logo.webp" alt="" width={64} height={64} priority className={`relative z-10 ${img} animate-bob object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-110`} />
    </span>
  );
}

const STOPS: { href: string; label: string; kind: string; hint: string; audiences?: AudienceType[] }[] = [
  { href: '/', label: 'Start', kind: 'start', hint: 'The festival gate' },
  { href: '/events', label: 'Events', kind: 'events', hint: '50+ battles & workshops' },
  { href: '/map', label: 'Campus & GHS Map', kind: 'map', hint: 'Live 3D campus twin' },
  { href: '/accommodation', label: 'Stay', kind: 'stay', hint: 'Outhouse rooms & gatepass', audiences: ['outhouse'] },
  { href: '/dashboard', label: 'My Caravan', kind: 'caravan', hint: 'Your registrations' },
  { href: '/admin', label: 'Admin', kind: 'admin', hint: 'Desk consoles' },
];

const RAIL_TAGLINES = ['19–21 FEB 2027', 'MUJ JAIPUR', '3 DIN · FULL VIBE', 'PADHARO MHARE DES'];

export function CaravanRail() {
  const pathname = usePathname();
  const { audience } = useAudience();
  const { replay } = useIntro();
  const isHome = pathname === '/';
  const [progress, setProgress] = useState(0);
  const [hoveredStop, setHoveredStop] = useState<number | null>(null);
  const frame = useRef(0);

  const stops = STOPS.filter((s) => !s.audiences || s.audiences.includes(audience));
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const activeIndex = Math.max(0, stops.findIndex((s) => isActive(s.href)));
  const p = isHome ? progress : activeIndex / Math.max(1, stops.length - 1);

  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame.current);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [isHome]);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-marigold/20 bg-gradient-to-b from-indigo via-indigo to-night px-6 py-8 backdrop-blur-xl lg:flex">
        {/* Brand */}
        <Link href="/" className="group mb-8 flex items-center gap-3" aria-label={`${FEST_INFO.name} home`}>
          <BrandMark />
          <span className="leading-none">
            <span className="block font-display text-xl text-desert-sand transition-colors duration-300 group-hover:text-saffron">Oneiros</span>
            <span className="mt-1 block font-accent text-[11px] font-semibold uppercase tracking-[0.34em] text-saffron">2027</span>
          </span>
        </Link>

        {/* Navigation */}
        <div className="relative flex-1">
          {/* Progress track */}
          <div className="absolute left-[15px] top-2 bottom-2 w-0.5 bg-cream/10" aria-hidden="true" />
          <div
            className="absolute left-[15px] top-2 w-0.5 -translate-x-1/2 overflow-hidden rounded-full bg-gradient-to-b from-marigold via-saffron to-rani shadow-[0_0_12px_rgba(255,107,53,0.6)] transition-[height] duration-500"
            style={{ height: `calc(${p * 100}% - 8px)` }}
            aria-hidden="true"
          />
          
          {/* Camel indicator */}
          <div
            className="absolute left-0 z-10 -translate-x-1/4 text-saffron transition-[top] duration-500 ease-out"
            style={{ top: `calc(${p * 100}% - 10px)` }}
            aria-hidden="true"
          >
            <CamelIcon className="h-6 w-8 animate-sway drop-shadow-[0_0_12px_rgba(233,196,106,0.9)]" />
          </div>

          {/* Stop nodes */}
          <nav className="relative flex flex-col gap-5">
            {stops.map((stop, idx) => {
              const active = isActive(stop.href);
              return (
                <Link
                  key={stop.href}
                  href={stop.href}
                  onMouseEnter={() => setHoveredStop(idx)}
                  onMouseLeave={() => setHoveredStop(null)}
                  aria-current={active ? 'page' : undefined}
                  className={`group relative flex items-center gap-4 pl-8 font-accent text-sm font-semibold uppercase tracking-[0.14em] transition-all duration-300 ${
                    active ? 'text-marigold' : 'text-desert-sand/70 hover:text-saffron'
                  }`}
                >
                  {/* Node circle */}
                  <span className={`relative grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 transition-all duration-300 ${
                    active
                      ? 'border-marigold bg-marigold/20 shadow-[0_0_20px_rgba(255,107,53,0.7)]'
                      : 'border-sand/30 bg-indigo group-hover:border-saffron group-hover:scale-110'
                  }`}>
                    {active && <span className="absolute inset-0 animate-ping rounded-full border-2 border-marigold/60" aria-hidden="true" />}
                    <StopIcon kind={stop.kind} className="h-4 w-4" />
                  </span>
                  
                  {/* Label */}
                  <span className="leading-tight">{stop.label}</span>
                  
                  {/* Hover tooltip */}
                  {hoveredStop === idx && (
                    <span className="pointer-events-none absolute left-full top-1/2 z-30 ml-4 w-48 -translate-y-1/2 rounded-xl border border-saffron/40 bg-indigo/95 px-4 py-3 font-accent text-[11px] font-medium normal-case tracking-normal text-cream/90 shadow-2xl backdrop-blur">
                      <span className="block text-saffron">{stop.hint}</span>
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom controls */}
        <div className="mt-6 space-y-4">
          {/* Replay button */}
          <button
            type="button"
            onClick={replay}
            className="group relative w-full overflow-hidden rounded-full border border-saffron/50 bg-gradient-to-r from-marigold/10 to-saffron/10 px-4 py-3 font-accent text-[11px] font-bold uppercase tracking-[0.2em] text-saffron transition hover:border-saffron hover:from-marigold/20 hover:to-saffron/20"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              <span className="text-lg">▶</span>
              Replay the walk
            </span>
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-saffron/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
          </button>

          {/* Audience toggle */}
          <AudienceToggle />

          {/* CA Portal */}
          <a
            href={CA_PORTAL_URL}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center gap-2 font-accent text-xs font-semibold uppercase tracking-[0.2em] text-turquoise transition hover:text-saffron"
          >
            <span>CA Portal</span>
            <span className="transition-transform group-hover:translate-x-1">↗</span>
          </a>

          {/* Scrolling tagline */}
          <div className="overflow-hidden rounded-full border border-sand/15 bg-night-soft/60 py-2" aria-hidden="true">
            <div className="flex w-max animate-marquee gap-8 font-accent text-[9px] font-bold uppercase tracking-[0.28em] text-cream/45">
              {[...RAIL_TAGLINES, ...RAIL_TAGLINES].map((t, i) => <span key={i}>{t}</span>)}
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-sand/20 bg-indigo/90 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 pr-24 pt-3">
          <Link href="/" className="group flex items-center gap-2.5" aria-label={`${FEST_INFO.name} home`}>
            <BrandMark compact />
            <span className="font-display text-lg text-desert-sand">Oneiros <span className="font-accent text-xs tracking-[0.25em] text-saffron">2027</span></span>
          </Link>
          <AudienceToggle />
        </div>
        <nav className="flex items-center gap-1 overflow-x-auto px-3 py-2">
          {stops.map((stop) => (
            <Link key={stop.href} href={stop.href} aria-current={isActive(stop.href) ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 font-accent text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                isActive(stop.href) ? 'border-marigold bg-marigold/15 text-marigold' : 'border-sand/25 text-desert-sand/75 hover:border-saffron hover:text-saffron'
              }`}>
              <StopIcon kind={stop.kind} className="h-3.5 w-3.5" />
              {stop.label}
            </Link>
          ))}
          <button type="button" onClick={replay} className="shrink-0 rounded-full border border-saffron/50 px-3 py-1.5 font-accent text-xs font-semibold uppercase tracking-[0.12em] text-saffron">▶ Walk</button>
        </nav>
        <div className="relative h-1 bg-night-soft" aria-hidden="true">
          <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-marigold via-saffron to-rani transition-[width] duration-300" style={{ width: `${p * 100}%` }} />
        </div>
      </header>
    </>
  );
}