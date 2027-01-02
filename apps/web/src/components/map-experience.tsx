'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAudience } from '@/lib/audience-context';
import { KIND_LABEL, LAYER_OF, MAP_PINS } from '@/lib/map-data';
import { DEMO_WIFI, loadStay } from '@/lib/fest-store';
import { DEFAULT_SETTINGS } from './campus-3d';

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

type LayerState = { venues: boolean; facilities: boolean; gates: boolean };
type SortKey = 'name' | 'kind';

const LAYER_CHIPS: { key: keyof LayerState; label: string; tone: string }[] = [
  { key: 'venues', label: 'Venues & Stages', tone: 'border-marigold text-marigold' },
  { key: 'facilities', label: 'Facilities', tone: 'border-turquoise text-turquoise' },
  { key: 'gates', label: 'Barricades & Entry Gates', tone: 'border-rani text-rani' },
];

function downloadText(filename: string, text: string, mime: string) {
  const url = URL.createObjectURL(new Blob([text], { type: `${mime};charset=utf-8` }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function MapExperience() {
  const params = useSearchParams();
  const { audience } = useAudience();
  const inHouse = audience === 'in_house';

  const [wifi, setWifi] = useState(DEMO_WIFI);
  const [layers, setLayers] = useState<LayerState>({ venues: true, facilities: true, gates: true });
  const [selectedId, setSelectedId] = useState<string | null>(params.get('focus') ?? 'main-stage');
  const [copied, setCopied] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('kind');
  const [glReady, setGlReady] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    setWifi(loadStay()?.wifi ?? DEMO_WIFI);
  }, []);

  useEffect(() => {
    const focus = params.get('focus');
    if (focus && MAP_PINS.some((p) => p.id === focus)) setSelectedId(focus);
  }, [params]);

  const selected = MAP_PINS.find((p) => p.id === selectedId) ?? null;

  const visiblePins = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = MAP_PINS.filter((p) => {
      if (!layers[LAYER_OF[p.kind]]) return false;
      if (!needle) return true;
      return `${p.name} ${p.desc} ${KIND_LABEL[p.kind]}`.toLowerCase().includes(needle);
    });
    return [...list].sort((a, b) =>
      sort === 'name'
        ? a.name.localeCompare(b.name)
        : KIND_LABEL[a.kind].localeCompare(KIND_LABEL[b.kind]) || a.name.localeCompare(b.name),
    );
  }, [query, sort, layers]);

  const activeCount = visiblePins.length;
  const totalCount = MAP_PINS.length;

  const copy = async (key: keyof typeof wifi) => {
    try {
      await navigator.clipboard.writeText(wifi[key]);
      setCopied(key);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  };

  const copyPinLink = async () => {
    if (!selectedId) return;
    const url = `${window.location.origin}/map?focus=${encodeURIComponent(selectedId)}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt('Copy this pin link', url);
    }
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 1800);
  };

  const exportPins = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const rows = [
      ['id', 'name', 'kind', 'layer', 'description'].join(','),
      ...visiblePins.map((p) =>
        [esc(p.id), esc(p.name), esc(KIND_LABEL[p.kind]), esc(LAYER_OF[p.kind]), esc(p.desc)].join(','),
      ),
    ].join('\r\n');
    downloadText('oneiros-map-pins.csv', rows, 'text/csv');
  };

  const resetCamera = () => {
    setGlReady(false);
    setResetKey((k: number) => k + 1);
  };

  const allOn = layers.venues && layers.facilities && layers.gates;
  const toggleAll = () => setLayers({ venues: !allOn, facilities: !allOn, gates: !allOn });

  return (
    <div className="space-y-6">
      <div className="glass-panel space-y-4 rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {LAYER_CHIPS.map((chip) => (
            <button
              key={chip.key}
              type="button"
              aria-pressed={layers[chip.key]}
              onClick={() => setLayers((s) => ({ ...s, [chip.key]: !s[chip.key] }))}
              className={`rounded-full border px-4 py-2 font-accent text-xs font-semibold uppercase tracking-[0.16em] transition-all ${
                layers[chip.key] ? `${chip.tone} bg-cream/5` : 'border-cream/20 text-cream/40 hover:border-cream/40'
              }`}
            >
              {chip.label}
            </button>
          ))}
          <button
            type="button"
            onClick={toggleAll}
            className="rounded-full border border-cream/25 px-4 py-2 font-accent text-xs font-semibold uppercase tracking-[0.16em] text-cream/70 transition hover:border-saffron hover:text-saffron"
          >
            {allOn ? 'Hide all layers' : 'Show all layers'}
          </button>
          <button
            type="button"
            onClick={resetCamera}
            className="rounded-full border border-saffron/50 px-4 py-2 font-accent text-xs font-semibold uppercase tracking-[0.16em] text-saffron transition hover:bg-saffron/10"
          >
            Reset camera
          </button>
          <button
            type="button"
            aria-pressed={expanded}
            onClick={() => setExpanded((v) => !v)}
            className="rounded-full border border-turquoise/50 px-4 py-2 font-accent text-xs font-semibold uppercase tracking-[0.16em] text-turquoise transition hover:bg-turquoise/10"
          >
            {expanded ? 'Collapse view' : 'Expand view'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search venues, gates, facilities…"
            aria-label="Search map pins"
            className="w-full rounded-full border border-cream/20 bg-indigo/60 px-4 py-2 font-accent text-sm text-desert-sand placeholder:text-cream/35 focus:border-saffron focus:outline-none sm:w-72"
          />
          <label className="flex items-center gap-2 font-accent text-[10px] uppercase tracking-[0.2em] text-cream/50">
            Sort
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="rounded-full border border-cream/20 bg-indigo px-3 py-2 font-accent text-xs text-desert-sand focus:border-saffron focus:outline-none"
            >
              <option value="kind">By kind</option>
              <option value="name">By name</option>
            </select>
          </label>
          <button
            type="button"
            onClick={copyPinLink}
            disabled={!selectedId}
            className={`rounded-full border px-4 py-2 font-accent text-xs font-semibold uppercase tracking-[0.16em] transition disabled:opacity-40 ${
              linkCopied ? 'border-turquoise bg-turquoise/15 text-turquoise' : 'border-marigold/50 text-marigold hover:bg-marigold/10'
            }`}
          >
            {linkCopied ? 'Link copied ✓' : 'Copy link to pin'}
          </button>
          <button
            type="button"
            onClick={exportPins}
            disabled={activeCount === 0}
            className="rounded-full border border-cream/25 px-4 py-2 font-accent text-xs font-semibold uppercase tracking-[0.16em] text-cream/70 transition hover:border-turquoise hover:text-turquoise disabled:opacity-40"
          >
            Export pins · CSV
          </button>
          <span className="ml-auto flex items-center gap-2 rounded-full bg-cream/5 px-4 py-2 font-accent text-[11px] uppercase tracking-[0.16em] text-cream/60">
            <span className={`h-2 w-2 rounded-full ${glReady ? 'bg-turquoise' : 'bg-saffron animate-pulse'}`} />
            {glReady ? 'WebGL live' : 'Booting scene'}
          </span>
        </div>

        <p className="font-accent text-[11px] uppercase tracking-[0.18em] text-cream/45">
          {inHouse ? 'Highlighting internal routes & venues' : 'Highlighting visitor gates & check-in'} · showing {activeCount} of {totalCount} pins
        </p>
      </div>

      <div
        className={`relative overflow-hidden rounded-3xl border border-sand/25 shadow-[0_0_60px_rgba(255,107,53,0.12)] transition-[height] duration-500 ${
          expanded ? 'h-[86vh] min-h-[520px]' : 'h-[62vh] min-h-[420px]'
        }`}
      >
        <Campus3D
          key={resetKey}
          layers={layers}
          audience={audience}
          selectedId={selectedId}
          onSelect={setSelectedId}
          settings={DEFAULT_SETTINGS}
          onGl={() => setGlReady(true)}
        />
        <p className="pointer-events-none absolute bottom-3 left-4 font-accent text-[11px] uppercase tracking-[0.2em] text-cream/50">
          Drag to orbit · wheel / pinch to zoom · click a pin
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-accent text-xs font-semibold uppercase tracking-[0.28em] text-saffron">Legend</p>
            {(query || !allOn) && (
              <button
                type="button"
                onClick={() => { setQuery(''); setLayers({ venues: true, facilities: true, gates: true }); }}
                className="font-accent text-[10px] uppercase tracking-[0.18em] text-cream/50 underline decoration-cream/30 underline-offset-4 transition hover:text-saffron"
              >
                Clear filters
              </button>
            )}
          </div>

          {visiblePins.length === 0 ? (
            <div className="mt-6 rounded-xl border border-cream/15 bg-indigo/50 p-8 text-center">
              <p className="font-display text-xl text-desert-sand">No pins match.</p>
              <p className="mt-2 text-sm text-cream/60">Turn a layer back on or clear the search.</p>
            </div>
          ) : (
            <ul
              className="map-scroll mt-4 grid max-h-[420px] gap-2 overflow-y-auto pr-2 sm:grid-cols-2"
              style={{ scrollbarWidth: 'thin', scrollbarColor: '#ff6b35 rgba(20,16,24,0.7)' }}
            >
              {visiblePins.map((pin) => (
                <li key={pin.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(pin.id)}
                    className={`w-full rounded-xl border px-3 py-2 text-left font-accent text-sm transition ${
                      selectedId === pin.id
                        ? 'border-saffron bg-saffron/10 text-saffron'
                        : 'border-cream/15 text-cream/80 hover:border-marigold hover:text-marigold'
                    }`}
                  >
                    <span className="block text-[10px] uppercase tracking-[0.2em] opacity-70">{KIND_LABEL[pin.kind]}</span>
                    {pin.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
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
              {(Object.keys(wifi) as (keyof typeof wifi)[]).map((key) => (
                <div key={key} className="flex items-center justify-between gap-3 rounded-xl border border-cream/15 bg-indigo/60 px-3 py-2">
                  <div className="min-w-0">
                    <p className="font-accent text-[10px] uppercase tracking-[0.24em] text-cream/50">{key}</p>
                    <p className="truncate font-accent text-sm font-semibold text-desert-sand">{wifi[key]}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copy(key)}
                    className={`shrink-0 rounded-full border px-3 py-1 font-accent text-[11px] font-semibold uppercase tracking-[0.16em] transition ${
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