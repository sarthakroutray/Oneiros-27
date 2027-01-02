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

const STOPS: { href: string; label: string; kind: string; hint: string; numeral: string; audiences?: AudienceType[] }[] = [
  { href: '/', label: 'Start', kind: 'start', hint: 'The festival gate', numeral: '01' },
  { href: '/events', label: 'Events', kind: 'events', hint: '50+ battles & workshops', numeral: '02' },
  { href: '/map', label: 'Campus & GHS Map', kind: 'map', hint: 'Live 3D campus twin', numeral: '03' },
  { href: '/accommodation', label: 'Stay', kind: 'stay', hint: 'Outhouse rooms & gatepass', numeral: '04', audiences: ['outhouse'] },
  { href: '/dashboard', label: 'My Caravan', kind: 'caravan', hint: 'Registrations & gatepass', numeral: '05' },
  { href: '/admin', label: 'Admin', kind: 'admin', hint: 'Desk consoles', numeral: '06' },
];

const CHAPTERS = [
  { id: 'prologue', label: 'Prologue', numeral: '00' },
  { id: 'dunes', label: 'The Dunes', numeral: 'I' },
  { id: 'twin', label: 'The Twin', numeral: 'II' },
  { id: 'stars', label: 'Star Nights', numeral: 'III' },
  { id: 'route', label: 'The Route', numeral: 'IV' },
  { id: 'darbar', label: 'The Darbar', numeral: 'V' },
  { id: 'finale', label: 'Finale', numeral: 'VI' },
];

const TICKER = ['MUJ JAIPUR', '3 DIN · FULL VIBE', 'PADHARO MHARE DES', '19–21 FEB 2027', 'THAR-CORE'];

export function CaravanRail() {
  const pathname = usePathname();
  const { audience } = useAudience();
  const { replay } = useIntro();
  const isHome = pathname === '/';
  const [progress, setProgress] = useState(0);
  const [chapter, setChapter] = useState(0);
  const frame = useRef(0);

  const stops = STOPS.filter((s) => !s.audiences || s.audiences.includes(audience));
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const activeIndex = Math.max(0, stops.findIndex((s) => isActive(s.href)));
  const p = isHome ? progress : activeIndex / Math.max(1, stops.length - 1);

  useEffect(() => {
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
  }, [pathname]);

  useEffect(() => {
    if (!isHome) return;
    const els = CHAPTERS.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          const i = els.indexOf(e.target as HTMLElement);
          if (i >= 0) setChapter(i);
        }
      }
    }, { rootMargin: '-45% 0px -45% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [isHome]);

  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <>
      <aside className="rail-panel fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col overflow-hidden lg:flex">
        <div className="pointer-events-none absolute inset-0 rail-grain" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-[10px] rail-perforation" aria-hidden="true" />

        <div className="relative px-5 pt-6">
          <Link href="/" className="group block -rotate-1" aria-label={`${FEST_INFO.name} home`}>
            <span className="brand-chip flex items-center gap-3 px-3 py-2.5">
              <span className="relative grid h-11 w-11 shrink-0 place-items-center">
                <span className="absolute inset-0 animate-rangoli-slow rounded-full border border-dashed border-ink/45" />
                <span className="absolute inset-1 animate-rangoli-rev rounded-full border border-dotted border-riso-magenta/60" />
                <span className="relative z-10 grid h-7 w-7 place-items-center rounded-full bg-ink">
                  <Image src="/logo.webp" alt="" width={28} height={28} priority className="h-5 w-5 object-contain" />
                </span>
              </span>
              <span className="leading-none">
                <span className="block font-display text-xl text-ink">Oneiros</span>
                <span className="mt-1 block font-accent text-[10px] font-black uppercase tracking-[0.34em] text-riso-orange">2027</span>
              </span>
            </span>
          </Link>
        </div>

        <div className="relative mt-6 flex-1 overflow-y-auto rail-scroll px-5 pb-4">
          <div className="relative pl-7">
            <span className="absolute bottom-2 left-[9px] top-2 w-[2px] rail-trail" aria-hidden="true" />
            <span
              className="absolute left-[9px] top-2 w-[2px] bg-gradient-to-b from-riso-orange via-riso-magenta to-acid transition-[height] duration-500"
              style={{ height: `calc(${p * 100}% - 8px)` }}
              aria-hidden="true"
            />
            <span
              className="absolute left-0 z-10 -translate-x-[3px] text-acid transition-[top] duration-500 ease-out"
              style={{ top: `calc(${p * 100}% - 10px)` }}
              aria-hidden="true"
            >
              <CamelIcon className="h-6 w-8 animate-sway drop-shadow-[0_0_10px_rgba(198,244,50,0.6)]" />
            </span>

            <nav className="relative flex flex-col gap-1.5">
              {stops.map((stop) => {
                const active = isActive(stop.href);
                return (
                  <div key={stop.href}>
                    <Link
                      href={stop.href}
                      aria-current={active ? 'page' : undefined}
                      className={`group relative flex items-center gap-3 rounded-xl px-2 py-2.5 transition ${active ? 'bg-acid text-ink' : 'text-cream/75 hover:bg-cream/8 hover:text-paper'}`}
                    >
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border ${active ? 'border-ink/40 bg-ink/10' : 'border-cream/20 group-hover:border-acid/60'}`}>
                        <StopIcon kind={stop.kind} className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-accent text-[13px] font-bold uppercase tracking-[0.12em]">{stop.label}</span>
                        <span className={`block truncate font-accent text-[9px] uppercase tracking-[0.16em] ${active ? 'text-ink/65' : 'text-cream/40'}`}>{stop.hint}</span>
                      </span>
                      <span className={`font-accent text-[10px] font-black tabular-nums ${active ? 'text-ink/70' : 'text-cream/30'}`}>{stop.numeral}</span>
                    </Link>

                    {isHome && stop.href === '/' && (
                      <ul className="ml-10 mt-1 space-y-0.5 border-l border-dashed border-cream/20 pl-3">
                        {CHAPTERS.map((c, i) => (
                          <li key={c.id}>
                            <button
                              type="button"
                              onClick={() => jump(c.id)}
                              aria-current={chapter === i ? 'true' : undefined}
                              className={`flex w-full items-center gap-2 rounded-md px-2 py-1 text-left font-accent text-[10px] uppercase tracking-[0.18em] transition ${chapter === i ? 'bg-riso-magenta/20 text-riso-magenta' : 'text-cream/45 hover:text-saffron'}`}
                            >
                              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${chapter === i ? 'bg-riso-magenta' : 'bg-cream/25'}`} />
                              <span className="w-5 shrink-0 tabular-nums opacity-70">{c.numeral}</span>
                              <span className="whitespace-nowrap">{c.label}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="relative space-y-3 px-5 pb-5 pt-3">
          <button type="button" onClick={replay} className="group relative w-full overflow-hidden rounded-xl border border-acid/50 bg-acid/10 px-4 py-2.5 font-accent text-[10px] font-black uppercase tracking-[0.2em] text-acid transition hover:bg-acid hover:text-ink">
            <span className="relative z-10">▶ Replay the walk</span>
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-acid/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
          </button>

          <div className="ticket-stub p-2">
            <AudienceToggle />
          </div>

          <a href={CA_PORTAL_URL} target="_blank" rel="noreferrer" className="stamp-link flex items-center justify-between px-3 py-2 font-accent text-[10px] font-black uppercase tracking-[0.2em]">
            CA Portal <span aria-hidden="true">↗</span>
          </a>

          <div className="overflow-hidden rounded-md bg-acid py-1.5" aria-hidden="true">
            <div className="flex w-max animate-marquee gap-6 font-accent text-[9px] font-black uppercase tracking-[0.26em] text-ink">
              {[...TICKER, ...TICKER].map((t, i) => <span key={i}>{t}</span>)}
            </div>
          </div>
        </div>
      </aside>

      <header className="fixed inset-x-0 top-0 z-40 border-b-2 border-ink bg-paper lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5">
          <Link href="/" className="flex items-center gap-2.5" aria-label={`${FEST_INFO.name} home`}>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ink">
              <Image src="/logo.webp" alt="" width={32} height={32} priority className="h-6 w-6 object-contain" />
            </span>
            <span className="font-display text-lg text-ink">Oneiros <span className="font-accent text-[11px] font-black tracking-[0.24em] text-riso-orange">2027</span></span>
          </Link>
          <AudienceToggle />
        </div>
        <nav className="rail-scroll flex items-center gap-1.5 overflow-x-auto px-3 pb-2.5">
          {stops.map((stop) => (
            <Link
              key={stop.href}
              href={stop.href}
              aria-current={isActive(stop.href) ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1.5 font-accent text-[11px] font-bold uppercase tracking-[0.12em] transition ${isActive(stop.href) ? 'bg-ink text-paper' : 'bg-transparent text-ink hover:bg-ink/10'}`}
            >
              <StopIcon kind={stop.kind} className="h-3.5 w-3.5" />
              {stop.label}
            </Link>
          ))}
          <button type="button" onClick={replay} className="shrink-0 rounded-full border-2 border-ink bg-acid px-3 py-1.5 font-accent text-[11px] font-bold uppercase tracking-[0.12em] text-ink">▶ Walk</button>
        </nav>
        <div className="relative h-1 bg-ink/15" aria-hidden="true">
          <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-riso-orange via-riso-magenta to-acid transition-[width] duration-300" style={{ width: `${p * 100}%` }} />
        </div>
      </header>
    </>
  );
}