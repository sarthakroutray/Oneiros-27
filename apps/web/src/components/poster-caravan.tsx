'use client';

import { useEffect, useRef, useState } from 'react';

type Card =
  | { type: 'img'; src: string; title: string; kicker: string }
  | { type: 'grad'; g: string; title: string; kicker: string };

const CARDS: Card[] = [
  { type: 'img', src: '/oneiros-genz-poster.png', title: 'Official Drop', kicker: 'Oneiros 2027' },
  { type: 'img', src: '/MUJ_typography.png', title: 'The University', kicker: 'Manipal Jaipur' },
  { type: 'grad', g: 'from-rani via-marigold to-saffron', title: 'STAR NIGHT', kicker: 'Pronite Ground' },
  { type: 'grad', g: 'from-turquoise via-indigo to-plum', title: 'ROBOWARS', kicker: 'AB3 Forecourt' },
  { type: 'grad', g: 'from-pinkcity via-rani to-marigold', title: 'GHOOMAR', kicker: 'Main Stage' },
  { type: 'grad', g: 'from-saffron via-marigold to-rust', title: 'HACK 24H', kicker: 'LHC Atriums' },
  { type: 'grad', g: 'from-plum via-rani to-pinkcity', title: 'COMEDY', kicker: 'Old Auditorium' },
];

function CardFace({ c }: { c: Card }) {
  if (c.type === 'img') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-3xl border border-saffron/40 bg-indigo shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={c.src} alt={`${c.kicker} — ${c.title}`} className="pc-parallax h-full w-full object-cover" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-indigo via-indigo/85 to-transparent px-5 pb-5 pt-20">
          <p className="font-accent text-[10px] font-bold uppercase tracking-[0.3em] text-saffron">{c.kicker}</p>
          <p className="mt-1 font-display text-2xl leading-tight text-desert-sand">{c.title}</p>
        </div>
      </div>
    );
  }
  return (
    <div className={`relative flex h-full w-full flex-col overflow-hidden rounded-3xl bg-gradient-to-br ${c.g} p-6 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)]`}>
      <div className="absolute inset-0 backdrop-halftone opacity-40" aria-hidden="true" />
      <div className="absolute inset-0 grain-overlay" aria-hidden="true" />
      <p className="relative font-accent text-[10px] font-bold uppercase tracking-[0.3em] text-indigo/80">{c.kicker}</p>
      <h3 className="pc-parallax relative mt-6 font-display text-4xl uppercase leading-none text-indigo sm:text-5xl">{c.title}</h3>
      <div className="relative mt-6 h-1.5 w-16 rounded-full bg-indigo/70" />
      <p className="relative mt-auto pt-8 font-accent text-[10px] font-bold uppercase tracking-[0.24em] text-indigo/70">
        Oneiros 2027 · Desert Festival
      </p>
    </div>
  );
}

export function PosterCaravan() {
  const sectionRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const [mode, setMode] = useState<'pinned' | 'flat'>('pinned');

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (coarse || reduced) { setMode('flat'); return; }

    const section = sectionRef.current;
    const row = rowRef.current;
    const track = trackRef.current;
    if (!section || !row || !track) return;

    let raf = 0;
    const cards = Array.from(track.children) as HTMLElement[];

    const tick = () => {
      const total = section.offsetHeight - window.innerHeight;
      const rect = section.getBoundingClientRect();
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      const travel = Math.max(0, track.scrollWidth - row.clientWidth);
      track.style.transform = `translate3d(${-p * travel}px,0,0)`;

      const rr = row.getBoundingClientRect();
      const center = rr.left + rr.width / 2;
      cards.forEach((card) => {
        const r = card.getBoundingClientRect();
        const d = (r.left + r.width / 2 - center) / Math.max(1, rr.width);
        const ad = Math.min(1, Math.abs(d));
        card.style.transform = `rotate(${d * -2}deg) scale(${1 - ad * 0.06})`;
        card.style.opacity = String(1 - ad * 0.34);
        const inner = card.querySelector('.pc-parallax') as HTMLElement | null;
        if (inner) inner.style.transform = `translate3d(${d * -20}px,0,0) scale(1.06)`;
      });

      if (fillRef.current) fillRef.current.style.width = `${p * 100}%`;
      if (countRef.current) {
        countRef.current.textContent = `${String(Math.round(p * (CARDS.length - 1)) + 1).padStart(2, '0')} / ${String(CARDS.length).padStart(2, '0')}`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  const jump = (i: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const total = section.offsetHeight - window.innerHeight;
    window.scrollTo({ top: section.offsetTop + (i / (CARDS.length - 1)) * total, behavior: 'smooth' });
  };

  const header = (
    <div className="shrink-0">
      <p className="font-accent text-xs font-semibold uppercase tracking-[0.34em] text-pinkcity">The Poster Caravan</p>
      <h2 className="mt-3 font-display text-5xl leading-none text-desert-sand sm:text-7xl">Drops &amp; Dispatches</h2>
    </div>
  );

  const rail = (
    <div className="shrink-0 pt-5">
      <div className="flex items-center gap-3 sm:gap-4">
        <button type="button" onClick={() => jump(0)} aria-label="First poster" className="rounded-full border border-sand/30 px-3 py-1.5 font-accent text-[10px] font-bold uppercase tracking-[0.16em] text-cream/70 transition hover:border-saffron hover:text-saffron">⟨⟨</button>
        <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-cream/12">
          <div ref={fillRef} className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-pinkcity via-rani to-marigold shadow-[0_0_10px_rgba(231,134,192,0.7)]" style={{ width: '0%' }} />
        </div>
        <span ref={countRef} className="font-accent text-[11px] tabular-nums tracking-[0.2em] text-saffron">01 / 07</span>
        <button type="button" onClick={() => jump(CARDS.length - 1)} aria-label="Last poster" className="rounded-full border border-sand/30 px-3 py-1.5 font-accent text-[10px] font-bold uppercase tracking-[0.16em] text-cream/70 transition hover:border-saffron hover:text-saffron">⟩⟩</button>
      </div>
    </div>
  );

  if (mode === 'flat') {
    return (
      <section data-caravan className="chapter relative px-5 py-24 sm:px-6 lg:px-16" aria-label="Poster wall">
        <div className="mx-auto max-w-6xl space-y-8">
          {header}
          <div className="pc-snap flex gap-4 overflow-x-auto pb-4">
            {CARDS.map((c) => (
              <div key={c.title} className="aspect-[4/5] w-[76vw] shrink-0 snap-center sm:w-[320px]">
                <CardFace c={c} />
              </div>
            ))}
          </div>
          <p className="font-accent text-[10px] uppercase tracking-[0.26em] text-cream/45">Swipe the caravan sideways</p>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      data-caravan
      className="relative"
      style={{ height: `calc(${CARDS.length * 55 + 100}vh)` }}
      aria-label="Poster caravan — scroll to travel"
    >
      <div className="sticky top-0 h-screen">
        <div className="caravan-gutter flex h-full flex-col pb-8 pr-5 pt-24 sm:pr-6 lg:pr-28">
          {header}
          <div ref={rowRef} className="relative mt-8 min-h-0 flex-1 overflow-hidden">
            <div ref={trackRef} className="absolute inset-y-0 left-0 flex w-max items-center gap-6 will-change-transform sm:gap-8">
              {CARDS.map((c) => (
                <div key={c.title} className="h-[92%] w-auto shrink-0 will-change-transform" style={{ aspectRatio: '4 / 5' }}>
                  <CardFace c={c} />
                </div>
              ))}
            </div>
          </div>
          {rail}
        </div>
      </div>
    </section>
  );
}