'use client';

import { useEffect, useState } from 'react';

const FLAG_COLORS = ['#ff6b35', '#e63946', '#2a9d8f', '#e9c46a'];

export function Toran({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className={`h-10 w-full ${className}`} aria-hidden="true">
      <path d="M0 8 Q300 34 600 8 T1200 8" fill="none" stroke="#e9c46a" strokeWidth="2" />
      {Array.from({ length: 24 }).map((_, i) => {
        const x = i * 50 + 25;
        const y = 8 + 22 * Math.abs(Math.sin((i / 23) * Math.PI * 2));
        return (
          <g key={i} className="animate-flag-sway" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${(i % 6) * 0.25}s` }}>
            <path d={`M${x - 9} ${y} L${x + 9} ${y} L${x} ${y + 20} Z`} fill={FLAG_COLORS[i % 4]} opacity="0.92" />
            <circle cx={x} cy={y + 20} r="2" fill="#e9e5d3" />
          </g>
        );
      })}
    </svg>
  );
}

export function AuroraLayer() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="aurora-blob absolute -left-40 top-0 h-[38rem] w-[38rem] animate-aurora rounded-full bg-marigold/40" />
      <div className="aurora-blob absolute -right-32 top-1/3 h-[34rem] w-[34rem] animate-aurora rounded-full bg-rani/35" style={{ animationDelay: '-7s' }} />
      <div className="aurora-blob absolute bottom-0 left-1/3 h-[30rem] w-[30rem] animate-aurora rounded-full bg-turquoise/30" style={{ animationDelay: '-14s' }} />
    </div>
  );
}

const LANTERNS = [
  { left: '6%', delay: '0s', dur: '9s', s: 10 }, { left: '18%', delay: '2s', dur: '12s', s: 7 },
  { left: '32%', delay: '1s', dur: '10s', s: 9 }, { left: '48%', delay: '3s', dur: '13s', s: 6 },
  { left: '63%', delay: '0.5s', dur: '9.5s', s: 10 }, { left: '76%', delay: '2.5s', dur: '11s', s: 7 },
  { left: '88%', delay: '1.5s', dur: '12.5s', s: 9 },
];

export function FloatingLanterns() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {LANTERNS.map((l, i) => (
        <span key={i} className="absolute bottom-16 animate-lantern rounded-full bg-saffron"
          style={{ left: l.left, width: l.s, height: l.s, animationDelay: l.delay, animationDuration: l.dur, boxShadow: '0 0 18px 6px rgba(233,196,106,0.45)' }} />
      ))}
    </div>
  );
}

const FEST_START = new Date('2027-02-19T09:00:00+05:30').getTime();

export function Countdown() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, FEST_START - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const parts = left === null
    ? [['––', 'Days'], ['––', 'Hrs'], ['––', 'Min'], ['––', 'Sec']]
    : [[Math.floor(left / 86400000), 'Days'], [Math.floor(left / 3600000) % 24, 'Hrs'], [Math.floor(left / 60000) % 60, 'Min'], [Math.floor(left / 1000) % 60, 'Sec']];
  return (
    <div className="flex justify-center gap-3" role="timer" aria-label="Countdown to Oneiros 2027">
      {parts.map(([v, label]) => (
        <div key={label as string} className="glass-panel min-w-16 rounded-xl px-3 py-2 text-center">
          <p className="font-accent text-2xl font-bold tabular-nums text-saffron">{String(v).padStart(2, '0')}</p>
          <p className="font-accent text-[10px] uppercase tracking-[0.24em] text-cream/60">{label}</p>
        </div>
      ))}
    </div>
  );
}

export function MarqueeTicker({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  const row = items.join('  ✦  ');
  return (
    <div className={`overflow-hidden border-y border-indigo/40 py-2 ${reverse ? 'bg-turquoise text-indigo' : 'bg-marigold text-indigo'}`}>
      <div className={`flex w-max font-accent text-sm font-bold uppercase tracking-[0.22em] ${reverse ? 'animate-marquee-rev' : 'animate-marquee'}`}>
        <span className="whitespace-nowrap px-4">{row}  ✦  </span>
        <span className="whitespace-nowrap px-4" aria-hidden="true">{row}  ✦  </span>
      </div>
    </div>
  );
}

export function StatsStrip() {
  const stats = [['156', 'Acre Campus'], ['15,000+', 'Students'], ['50+', 'Events'], ['3', 'Days of Chaos']];
  return (
    <div className="flex flex-wrap justify-center gap-x-10 gap-y-3">
      {stats.map(([n, l]) => (
        <div key={l} className="text-center">
          <p className="font-display text-3xl text-marigold">{n}</p>
          <p className="font-accent text-[11px] uppercase tracking-[0.24em] text-cream/60">{l}</p>
        </div>
      ))}
    </div>
  );
}

const HYPE_KEY = 'oneiros27:hype';
const BURST = Array.from({ length: 18 }).map((_, i) => {
  const a = (i / 18) * Math.PI * 2;
  return { dx: `${Math.cos(a) * 120}px`, dy: `${Math.sin(a) * 120}px`, rot: `${i * 40}deg`, c: FLAG_COLORS[i % 4] };
});

export function HypeButton() {
  const [hype, setHype] = useState(0);
  const [bursts, setBursts] = useState<number[]>([]);

  useEffect(() => {
    const read = () => setHype(Number(window.localStorage.getItem(HYPE_KEY) ?? '0'));
    read();
    window.addEventListener('oneiros:hype-change', read);
    return () => window.removeEventListener('oneiros:hype-change', read);
  }, []);

  const bang = () => {
    const next = hype + 1;
    window.localStorage.setItem(HYPE_KEY, String(next));
    setHype(next);
    const id = Date.now();
    setBursts((b) => [...b, id]);
    setTimeout(() => setBursts((b) => b.filter((x) => x !== id)), 950);
    window.dispatchEvent(new Event('oneiros:hype'));
    window.dispatchEvent(new Event('oneiros:hype-change'));
  };

  const level = Math.min(100, (hype % 100) + (hype > 0 ? 12 : 0));

  return (
    <div className="flex flex-col items-center gap-3">
      <button type="button" onClick={bang}
        className="group relative animate-glow-pulse rounded-full bg-gradient-to-r from-marigold via-rani to-pinkcity px-10 py-4 font-accent text-sm font-black uppercase tracking-[0.24em] text-indigo transition active:scale-95">
        <span className="relative z-10">Hit the dhol · {hype}</span>
        {bursts.map((id) => (
          <span key={id} className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden="true">
            {BURST.map((b, i) => (
              <span key={i} className="absolute block h-2 w-2 animate-burst rounded-sm"
                style={{ background: b.c, '--dx': b.dx, '--dy': b.dy, '--rot': b.rot } as React.CSSProperties} />
            ))}
          </span>
        ))}
      </button>
      <div className="w-56">
        <div className="flex justify-between font-accent text-[10px] uppercase tracking-[0.22em] text-cream/50">
          <span>Vibe meter</span><span className="text-saffron">{level}%</span>
        </div>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-night-soft">
          <div className="h-full rounded-full bg-gradient-to-r from-turquoise via-saffron to-rani transition-[width] duration-500" style={{ width: `${level}%` }} />
        </div>
      </div>
    </div>
  );
}

const STICKERS = [
  { t: 'THAR-CORE', c: 'bg-marigold', r: '-6deg' }, { t: '3 DIN · FULL VIBE', c: 'bg-pinkcity', r: '4deg' },
  { t: 'NO SLEEP CLUB', c: 'bg-turquoise', r: '-3deg' }, { t: 'CHAOS > CGPA', c: 'bg-saffron', r: '7deg' },
  { t: 'DHOL > DEADLINES', c: 'bg-rani', r: '-8deg' }, { t: 'DESERT MODE: ON', c: 'bg-cream', r: '3deg' },
];

export function StickerWall() {
  const [popped, setPopped] = useState<number | null>(null);
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {STICKERS.map((s, i) => (
        <button key={s.t} type="button"
          onClick={() => { setPopped(i); window.dispatchEvent(new Event('oneiros:hype')); setTimeout(() => setPopped(null), 450); }}
          className={`sticker ${s.c} rounded-lg px-4 py-2 font-accent text-xs font-black uppercase tracking-[0.18em] text-indigo transition hover:scale-105 ${popped === i ? 'animate-pop' : ''}`}
          style={{ rotate: s.r }}>
          {s.t}
        </button>
      ))}
    </div>
  );
}

const POSTERS = [
  { t: 'STAR NIGHT', s: 'Pronite Ground', g: 'from-rani via-marigold to-saffron' },
  { t: 'ROBOWARS', s: 'AB3 Forecourt', g: 'from-turquoise via-indigo to-plum' },
  { t: 'GHOOMAR', s: 'Main Stage', g: 'from-pinkcity via-rani to-marigold' },
  { t: 'HACK 24H', s: 'LHC Atriums', g: 'from-saffron via-marigold to-rust' },
  { t: 'COMEDY', s: 'Old Auditorium', g: 'from-plum via-rani to-pinkcity' },
  { t: 'BAZAAR', s: 'Food Court', g: 'from-turquoise via-saffron to-marigold' },
];

export function PosterWall() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <article className="poster-tilt relative overflow-hidden rounded-3xl border border-saffron/40 bg-indigo" style={{ rotate: '-1deg' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/poster-oneiros.webp"
          alt="Oneiros 2027 official poster"
          className="h-full w-full object-cover"
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-indigo to-transparent p-4">
          <p className="font-accent text-[10px] font-bold uppercase tracking-[0.3em] text-saffron">Official drop</p>
        </div>
      </article>
      {POSTERS.slice(1).map((p, i) => (
        <article key={p.t} className={`poster-tilt relative overflow-hidden rounded-3xl bg-gradient-to-br ${p.g} p-6`} style={{ rotate: `${(i % 3) - 1}deg` }}>
          <div className="absolute inset-0 backdrop-halftone opacity-40" aria-hidden="true" />
          <div className="absolute inset-0 grain-overlay" aria-hidden="true" />
          <p className="relative font-accent text-[10px] font-bold uppercase tracking-[0.3em] text-indigo/80">Oneiros 2027</p>
          <h3 className="relative mt-6 font-display text-4xl uppercase leading-none text-indigo">{p.t}</h3>
          <p className="relative mt-3 font-accent text-xs font-bold uppercase tracking-[0.2em] text-indigo/70">{p.s}</p>
          <div className="relative mt-8 h-1.5 w-16 rounded-full bg-indigo/70" />
        </article>
      ))}
    </div>
  );
}

export function CrowdSilhouette() {
  return (
    <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="h-24 w-full text-indigo" aria-hidden="true">
      {Array.from({ length: 40 }).map((_, i) => {
        const x = i * 30 + 10;
        const h = 40 + ((i * 37) % 34);
        return (
          <g key={i} className="animate-crowd" style={{ transformOrigin: `${x}px 120px`, animationDelay: `${(i % 8) * 0.18}s` }}>
            <circle cx={x} cy={120 - h} r="9" fill="currentColor" />
            <path d={`M${x - 13} 120 v-${h - 12} a13 13 0 0 1 26 0 V120 Z`} fill="currentColor" />
            {i % 3 === 0 && <path d={`M${x - 10} ${120 - h + 6} l-12 -26 M${x + 10} ${120 - h + 6} l12 -26`} stroke="currentColor" strokeWidth="5" strokeLinecap="round" />}
          </g>
        );
      })}
      <rect y="112" width="1200" height="10" fill="currentColor" />
    </svg>
  );
}