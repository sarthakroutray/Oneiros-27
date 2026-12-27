'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAudience } from '@/lib/audience-context';
import { EVENTS, isTeam, loadRegistrations, priceFor, type EventCategory, type Registration } from '@/lib/events-data';
import { PriceBadge } from './price-badge';
import { EventDrawer } from './event-drawer';

const CATS: { key: 'all' | EventCategory; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'technical', label: 'Technical' },
  { key: 'cultural', label: 'Cultural' },
  { key: 'other', label: 'Other' },
];

const TONE_BG: Record<string, string> = {
  marigold: 'from-marigold/40',
  rani: 'from-rani/40',
  turquoise: 'from-turquoise/40',
  saffron: 'from-saffron/40',
};

export function EventsExplorer() {
  const { audience } = useAudience();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<'all' | EventCategory>('all');
  const [fee, setFee] = useState<'all' | 'free' | 'paid'>('all');
  const [team, setTeam] = useState<'all' | 'solo' | 'team'>('all');
  const [regs, setRegs] = useState<Record<string, Registration>>({});
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => setRegs(loadRegistrations()), []);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return EVENTS.filter((ev) => {
      if (cat !== 'all' && ev.category !== cat) return false;
      const price = priceFor(ev, audience);
      if (fee === 'free' && price !== 0) return false;
      if (fee === 'paid' && price === 0) return false;
      if (team === 'solo' && isTeam(ev)) return false;
      if (team === 'team' && !isTeam(ev)) return false;
      if (needle && !`${ev.name} ${ev.tag} ${ev.venueName}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [q, cat, fee, team, audience]);

  const open = EVENTS.find((e) => e.id === openId) ?? null;
  const chip = (active: boolean) =>
    `rounded-full border px-4 py-1.5 font-accent text-[11px] font-semibold uppercase tracking-[0.16em] transition ${
      active ? 'border-marigold bg-marigold/15 text-marigold' : 'border-sand/25 text-cream/60 hover:border-saffron hover:text-saffron'
    }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search events, tags, venues…"
          aria-label="Search events"
          className="w-full max-w-xs rounded-full border border-sand/30 bg-night-soft px-4 py-2 text-sm text-desert-sand placeholder:text-cream/40 focus:border-marigold focus:outline-none"
        />
        {CATS.map((c) => (
          <button key={c.key} type="button" onClick={() => setCat(c.key)} className={chip(cat === c.key)}>{c.label}</button>
        ))}
        <span className="mx-1 h-5 w-px bg-sand/25" aria-hidden="true" />
        {(['all', 'free', 'paid'] as const).map((f) => (
          <button key={f} type="button" onClick={() => setFee(f)} className={chip(fee === f)}>{f === 'all' ? 'Any fee' : f}</button>
        ))}
        {(['all', 'solo', 'team'] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTeam(t)} className={chip(team === t)}>{t === 'all' ? 'Any size' : t}</button>
        ))}
      </div>

      <p className="font-accent text-[11px] uppercase tracking-[0.24em] text-cream/50">
        {list.length} of {EVENTS.length} events · demo seed until the live API lands
      </p>

      {list.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center">
          <p className="font-display text-2xl text-desert-sand">Nothing in this dune.</p>
          <p className="mt-2 text-sm text-cream/60">No events match those filters.</p>
          <button
            type="button"
            onClick={() => { setQ(''); setCat('all'); setFee('all'); setTeam('all'); }}
            className="mt-5 rounded-full border border-marigold px-6 py-2 font-accent text-xs font-bold uppercase tracking-[0.2em] text-marigold hover:bg-marigold/10"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((ev) => {
            const reg = regs[ev.id];
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => setOpenId(ev.id)}
                className="glass-panel group overflow-hidden rounded-2xl text-left transition duration-300 hover:-translate-y-1 hover:border-marigold/60"
              >
                <div className={`relative h-20 bg-gradient-to-br ${TONE_BG[ev.tone]} via-night-soft to-night`}>
                  <div className="absolute inset-0 backdrop-halftone opacity-30" aria-hidden="true" />
                  <span className="absolute left-4 top-3 rounded-full bg-indigo/70 px-3 py-1 font-accent text-[10px] font-bold uppercase tracking-[0.2em] text-saffron">{ev.tag}</span>
                  {reg && (
                    <span className="absolute right-3 top-3 rounded-full bg-turquoise/20 px-3 py-1 font-accent text-[10px] font-bold uppercase tracking-[0.16em] text-turquoise">
                      {reg.status === 'registered' ? 'Registered' : reg.status === 'paid' ? 'Paid' : 'In verification'}
                    </span>
                  )}
                </div>
                <div className="space-y-3 p-5">
                  <h3 className="font-display text-xl text-desert-sand transition-colors group-hover:text-saffron">{ev.name}</h3>
                  <p className="font-accent text-[11px] uppercase tracking-[0.18em] text-cream/55">{ev.day} · {ev.time}</p>
                  <p className="text-xs text-cream/65">{ev.venueName}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <PriceBadge inHouse={ev.inHouse} outhouse={ev.outhouse} />
                    {isTeam(ev) && (
                      <span className="rounded-full border border-sand/30 px-3 py-1 font-accent text-[10px] uppercase tracking-[0.16em] text-sand">
                        Team {ev.teamMin}-{ev.teamMax}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {open && (
        <EventDrawer
          event={open}
          registration={regs[open.id] ?? null}
          onClose={() => setOpenId(null)}
          onSaved={(all) => setRegs(all)}
        />
      )}
    </div>
  );
}