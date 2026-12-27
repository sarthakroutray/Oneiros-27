'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useState } from 'react';
import { useAudience } from '@/lib/audience-context';
import { KIND_LABEL, LAYER_OF, MAP_PINS } from '@/lib/map-data';
import { useSearchParams } from 'next/navigation';
import { DEMO_WIFI, loadStay } from '@/lib/fest-store';
   import { DEFAULT_SETTINGS, type MapSettings } from './campus-3d';

const Campus3D = dynamic(() => import('@/components/campus-3d').then((m) => m.Campus3D), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center bg-night-soft">
      <Rangoli />
    </div>
  ),
});

function Rangoli() {
  return (
    <div className="flex flex-col items-center gap-4">
      <svg viewBox="0 0 100 100" className="h-16 w-16 animate-rangoli" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, i) => (
          <ellipse key={i} cx="50" cy="26" rx="7" ry="16" fill="none" stroke="#ff6b35" strokeWidth="2" transform={`rotate(${i * 45} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="7" fill="#e63946" />
        <circle cx="50" cy="50" r="44" fill="none" stroke="#e9c46a" strokeWidth="1.5" strokeDasharray="4 6" />
      </svg>
      <p className="font-accent text-xs uppercase tracking-[0.3em] text-saffron">Raising the dunes…</p>
    </div>
  );
}

export function MapExperience() {
      const WIFI = loadStay()?.wifi ?? DEMO_WIFI;
  const { audience } = useAudience();
  const [layers, setLayers] = useState({ venues: true, facilities: true, gates: true });
const params = useSearchParams();
  const [selectedId, setSelectedId] = useState<string | null>(params.get('focus') ?? 'main-stage');
  const [copied, setCopied] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);

  const selected = MAP_PINS.find((p) => p.id === selectedId) ?? null;
  const inHouse = audience === 'in_house';

  const copy = async (key: keyof typeof WIFI) => {
    try {
      await navigator.clipboard.writeText(WIFI[key]);
      setCopied(key);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  };

  const layerChips: { key: keyof typeof layers; label: string; tone: string }[] = [
    { key: 'venues', label: 'Venues & Stages', tone: 'border-marigold text-marigold' },
    { key: 'facilities', label: 'Facilities', tone: 'border-turquoise text-turquoise' },
    { key: 'gates', label: 'Barricades & Entry Gates', tone: 'border-rani text-rani' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        {layerChips.map((chip) => (
          <button
            key={chip.key}
            type="button"
            aria-pressed={layers[chip.key]}
            onClick={() => setLayers((s) => ({ ...s, [chip.key]: !s[chip.key] }))}
            className={`rounded-full border px-4 py-2 font-accent text-xs font-semibold uppercase tracking-[0.16em] transition-all ${
              layers[chip.key] ? `${chip.tone} bg-cream/5` : 'border-cream/20 text-cream/40'
            }`}
          >
            {chip.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setResetKey((k) => k + 1)}
          className="rounded-full border border-saffron/50 px-4 py-2 font-accent text-xs font-semibold uppercase tracking-[0.16em] text-saffron transition hover:bg-saffron/10"
        >
          Reset camera
        </button>
        <span className="rounded-full bg-cream/5 px-4 py-2 font-accent text-xs uppercase tracking-[0.16em] text-cream/60">
          {inHouse ? 'Highlighting internal routes & venues' : 'Highlighting visitor gates & check-in'}
        </span>
      </div>

      <div className="relative h-[62vh] min-h-[420px] overflow-hidden rounded-3xl border border-sand/25 shadow-[0_0_60px_rgba(255,107,53,0.12)]">
          <Campus3D 
     layers={layers} 
     audience={audience} 
     selectedId={selectedId} 
     onSelect={setSelectedId} 
     settings={DEFAULT_SETTINGS} 
     onGl={() => {}} 
   />
        <p className="pointer-events-none absolute bottom-3 left-4 font-accent text-[11px] uppercase tracking-[0.2em] text-cream/50">
          Drag to orbit · wheel / pinch to zoom · click a pin
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="glass-panel rounded-2xl p-5">
          <p className="font-accent text-xs font-semibold uppercase tracking-[0.28em] text-saffron">Legend</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {MAP_PINS.map((pin) => {
              const on = layers[LAYER_OF[pin.kind]];
              return (
                <li key={pin.id}>
                  <button
                    type="button"
                    disabled={!on}
                    onClick={() => setSelectedId(pin.id)}
                    className={`w-full rounded-xl border px-3 py-2 text-left font-accent text-sm transition ${
                      selectedId === pin.id
                        ? 'border-saffron bg-saffron/10 text-saffron'
                        : on
                          ? 'border-cream/15 text-cream/80 hover:border-marigold hover:text-marigold'
                          : 'border-cream/10 text-cream/30'
                    }`}
                  >
                    <span className="block text-[10px] uppercase tracking-[0.2em] opacity-70">{KIND_LABEL[pin.kind]}</span>
                    {pin.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="space-y-6">
          {selected && (
            <div className="glass-panel mirror-work rounded-2xl p-5">
              <p className="font-accent text-xs font-semibold uppercase tracking-[0.28em] text-marigold">
                {KIND_LABEL[selected.kind]}
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold text-desert-sand">{selected.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cream/75">{selected.desc}</p>
              <Link
                href="/events"
                className="link-underline mt-4 inline-block font-accent text-xs font-semibold uppercase tracking-[0.2em] text-turquoise hover:text-saffron"
              >
                See events at this venue →
              </Link>
            </div>
          )}

          <div className="glass-panel rounded-2xl p-5">
            <p className="font-accent text-xs font-semibold uppercase tracking-[0.28em] text-turquoise">
              Personal Wi-Fi Card · Preview
            </p>
            <p className="mt-2 text-xs leading-relaxed text-cream/60">
              Live credentials appear here after Hostel Admin verification (spec §5). These are preview values.
            </p>
            <div className="mt-4 space-y-2">
              {(Object.keys(WIFI) as (keyof typeof WIFI)[]).map((key) => (
                <div key={key} className="flex items-center justify-between gap-3 rounded-xl border border-cream/15 bg-indigo/60 px-3 py-2">
                  <div>
                    <p className="font-accent text-[10px] uppercase tracking-[0.24em] text-cream/50">{key}</p>
                    <p className="font-accent text-sm font-semibold text-desert-sand">{WIFI[key]}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copy(key)}
                    className={`rounded-full border px-3 py-1 font-accent text-[11px] font-semibold uppercase tracking-[0.16em] transition ${
                      copied === key
                        ? 'border-turquoise bg-turquoise/15 text-turquoise'
                        : 'border-saffron/50 text-saffron hover:bg-saffron/10'
                    }`}
                  >
                    {copied === key ? 'Copied ✓' : 'Copy'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}