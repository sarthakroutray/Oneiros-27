'use client';

import Link from 'next/link';
import { POSTER_SRC, type ShopId } from './intro-scene';

const PANELS: Record<ShopId, { title: string; kicker: string; body: React.ReactNode }> = {
  posters: {
    title: 'Events',
    kicker: '50+ battles & workshops',
    body: (
      <div className="space-y-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={POSTER_SRC}
          alt="Oneiros 2027 official poster — Manipal University Jaipur cultural fest, 19–21 February 2027"
          className="mx-auto w-40 rounded-xl border border-saffron/40 shadow-[0_10px_40px_-12px_rgba(255,107,53,0.5)] sm:w-48"
        />
        <div className="grid grid-cols-2 gap-2">
          {['Hackathon', 'Robowars', 'Dance Battle', 'Comedy Night'].map((e) => (
            <div key={e} className="rounded-lg border border-marigold/30 bg-marigold/10 p-3 text-center font-accent text-xs uppercase tracking-[0.16em] text-marigold">{e}</div>
          ))}
        </div>
      </div>
    ),
  },
  sponsors: {
    title: 'Sponsors',
    kicker: 'Title · Associate · Partners',
    body: (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-saffron/40 bg-saffron/10 p-4 text-center">
            <p className="font-accent text-[10px] uppercase tracking-[0.2em] text-saffron">Title Sponsor</p>
            <p className="mt-1 font-display text-xl text-desert-sand">Your Brand</p>
          </div>
          <div className="rounded-xl border border-pinkcity/40 bg-pinkcity/10 p-4 text-center">
            <p className="font-accent text-[10px] uppercase tracking-[0.2em] text-pinkcity">Associate</p>
            <p className="mt-1 font-display text-xl text-desert-sand">Your Brand</p>
          </div>
        </div>
        <p className="text-[11px] text-cream/50">
          Sponsor deck: <a href="mailto:sponsors@oneiros27.in" className="text-turquoise hover:text-saffron">sponsors@oneiros27.in</a>
        </p>
      </div>
    ),
  },
  merch: {
    title: 'Campus & GHS Map',
    kicker: 'Interactive 3D twin',
    body: (
      <div className="space-y-3">
        <p className="text-sm text-cream/75">
          Navigate the MUJ campus with filterable layers, audience-tailored highlights, and your personal Wi-Fi card.
        </p>
        <div className="flex flex-wrap gap-2">
          {['Venues', 'Facilities', 'Gates', 'Wi-Fi Card'].map((l) => (
            <span key={l} className="rounded-full border border-turquoise/40 px-3 py-1 font-accent text-[10px] uppercase tracking-[0.16em] text-turquoise">{l}</span>
          ))}
        </div>
      </div>
    ),
  },
  memories: {
    title: 'Live Now',
    kicker: 'Happening right now',
    body: (
      <div className="space-y-3">
        <div className="rounded-xl border border-rani/40 bg-rani/10 p-4">
          <p className="font-accent text-[10px] uppercase tracking-[0.2em] text-rani">Happening Now</p>
          <p className="mt-1 font-display text-lg text-desert-sand">Mr. & Ms. Oneiros</p>
          <p className="text-xs text-cream/60">Main Stage · Live Now</p>
        </div>
        <p className="text-[11px] text-cream/50">Check the Events page for the full schedule.</p>
      </div>
    ),
  },
  aftermovie: {
    title: 'Aftermovie',
    kicker: 'Last year, on this screen',
    body: <p className="text-sm text-cream/75">Press F at the wall to open the full player.</p>,
  },
};

const CTA: Record<ShopId, { href: string; label: string }> = {
  posters: { href: '/events', label: 'See all events' },
  sponsors: { href: '/', label: 'Home' },
  merch: { href: '/map', label: 'Open map' },
  memories: { href: '/events', label: 'Full schedule' },
  aftermovie: { href: '/', label: 'Home' },
};

export function GullyPanel({ shop, onClose, onLeave }: { shop: ShopId; onClose: () => void; onLeave: () => void }) {
  const panel = PANELS[shop];
  return (
    <div className="absolute inset-0 z-30 grid place-items-center bg-indigo/70 p-4 backdrop-blur-md">
      <div className="glass-panel max-h-[86vh] w-full max-w-lg overflow-y-auto rounded-3xl p-7 sm:p-9">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-accent text-[10px] font-bold uppercase tracking-[0.3em] text-saffron">{panel.kicker}</p>
            <h3 className="mt-2 font-display text-3xl text-desert-sand">{panel.title}</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close shop"
            className="rounded-full border border-cream/25 px-3 py-1 font-accent text-xs text-cream/70 hover:border-rani hover:text-rani">
            ✕
          </button>
        </div>
        <div className="mt-6">{panel.body}</div>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={CTA[shop].href} onClick={onLeave}
            className="rounded-full bg-marigold px-6 py-2.5 font-accent text-xs font-bold uppercase tracking-[0.18em] text-indigo hover:bg-saffron">
            {CTA[shop].label} →
          </Link>
          <button type="button" onClick={onClose}
            className="rounded-full border border-sand/30 px-6 py-2.5 font-accent text-xs font-bold uppercase tracking-[0.18em] text-cream/70 hover:border-saffron hover:text-saffron">
            Keep walking
          </button>
        </div>
      </div>
    </div>
  );
}