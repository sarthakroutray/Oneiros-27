'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAudience } from '@/lib/audience-context';
import { isTeam, priceFor, saveRegistration, type FestEvent, type Registration } from '@/lib/events-data';
import { downloadRulebook } from '@/lib/rulebook-pdf';
import { useScrollLock } from '@/lib/use-scroll-lock';
import { PriceBadge } from './price-badge';

type TeamRow = { name: string; email: string };

export function EventDrawer({ event, registration, onClose, onSaved }: {
  event: FestEvent;
  registration: Registration | null;
  onClose: () => void;
  onSaved: (all: Record<string, Registration>) => void;
}) {
  const { audience } = useAudience();
  const [step, setStep] = useState<'detail' | 'pay' | 'done'>(registration ? 'done' : 'detail');
  const [team, setTeam] = useState<TeamRow[]>(registration?.team ?? []);
  const [method, setMethod] = useState<'ccavenue' | 'upi'>('ccavenue');
  const [utr, setUtr] = useState('');
  const [shot, setShot] = useState('');
  const [ref, setRef] = useState(registration?.ref ?? '');
  const [error, setError] = useState('');
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useScrollLock(true);

  useEffect(() => {
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeRef.current(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const price = priceFor(event, audience);
  const teamEvent = isTeam(event);
  const locked = registration?.status === 'paid' || registration?.status === 'verification';
  const headcount = 1 + team.length;
  const total = event.fee === 'per_user_team' ? price * headcount : price;

  const addRow = () => {
    if (event.teamMax && headcount >= event.teamMax) return;
    setTeam((t) => [...t, { name: '', email: '' }]);
  };
  const setRow = (i: number, patch: Partial<TeamRow>) =>
    setTeam((t) => t.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const validateTeam = (): string => {
    if (!teamEvent) return '';
    if (event.teamMin && headcount < event.teamMin) return `Needs at least ${event.teamMin} members including you.`;
    for (const r of team) {
      if (!r.name.trim()) return 'Every teammate needs a name.';
      if (!/^\S+@\S+\.\S+$/.test(r.email)) return `Invalid email for ${r.name || 'a teammate'}.`;
    }
    const emails = team.map((r) => r.email.toLowerCase());
    if (new Set(emails).size !== emails.length) return 'Duplicate teammate emails.';
    return '';
  };

  const proceed = () => {
    const msg = validateTeam();
    if (msg) { setError(msg); return; }
    setError('');
    if (price === 0) {
      onSaved(saveRegistration({ eventId: event.id, status: 'registered', team, at: Date.now() }));
      setStep('done');
    } else setStep('pay');
  };

  const submitPayment = () => {
    if (method === 'upi') {
      if (!/^\d{12}$/.test(utr)) { setError('UTR must be exactly 12 digits.'); return; }
      if (!shot) { setError('Attach the payment screenshot.'); return; }
      setError('');
      onSaved(saveRegistration({ eventId: event.id, status: 'verification', team, utr, ref: ref.trim() || undefined, at: Date.now() }));
    } else {
      setError('');
      onSaved(saveRegistration({ eventId: event.id, status: 'paid', team, ref: ref.trim() || undefined, at: Date.now() }));
    }
    setStep('done');
  };

  const field = 'w-full rounded-xl border border-sand/30 bg-indigo px-3 py-2 text-sm text-desert-sand placeholder:text-cream/35 focus:border-marigold focus:outline-none';

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={event.name}>
      <button type="button" aria-label="Close details" onClick={onClose} className="absolute inset-0 bg-indigo/70 backdrop-blur-sm" />
      <aside
        ref={panelRef}
        tabIndex={-1}
        className="absolute right-0 top-0 flex h-dvh w-full max-w-xl flex-col border-l border-sand/25 bg-night-soft outline-none"
      >
        <header className="flex items-start justify-between gap-4 border-b border-sand/15 p-5 sm:p-6">
          <div>
            <p className="font-accent text-[11px] font-semibold uppercase tracking-[0.28em] text-saffron">{event.tag} · {event.category}</p>
            <h2 className="mt-2 font-display text-2xl text-desert-sand sm:text-3xl">{event.name}</h2>
          </div>
          <button type="button" onClick={onClose} className="shrink-0 rounded-full border border-sand/30 px-3 py-1 font-accent text-xs text-cream/70 hover:border-rani hover:text-rani">
            Esc ✕
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto overscroll-contain p-5 sm:p-6">
          <div className="relative h-28 overflow-hidden rounded-2xl bg-gradient-to-br from-marigold/35 via-night-soft to-night">
            <div className="absolute inset-0 backdrop-halftone opacity-40" aria-hidden="true" />
            <p className="absolute bottom-3 left-4 max-w-md text-xs leading-relaxed text-cream/80">{event.desc}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ['When', `${event.day} · ${event.time}`],
              ['Prize', event.prize],
            ].map(([k, v]) => (
              <div key={k} className="glass-panel rounded-xl p-4">
                <p className="font-accent text-[10px] uppercase tracking-[0.24em] text-cream/50">{k}</p>
                <p className="mt-1 text-sm text-desert-sand">{v}</p>
              </div>
            ))}
            <div className="glass-panel rounded-xl p-4 sm:col-span-2">
              <p className="font-accent text-[10px] uppercase tracking-[0.24em] text-cream/50">Venue</p>
              <Link href={`/map?focus=${event.venueId}`} className="link-underline mt-1 inline-block text-sm text-turquoise hover:text-saffron">
                {event.venueName} → open in 3D map
              </Link>
            </div>
          </div>

          <div className="glass-panel rounded-xl p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="font-accent text-[10px] uppercase tracking-[0.24em] text-cream/50">Rulebook</p>
              <button type="button" onClick={() => downloadRulebook(event)} className="rounded-full border border-saffron/50 px-4 py-1.5 font-accent text-[11px] font-bold uppercase tracking-[0.16em] text-saffron hover:bg-saffron/10">
                Download PDF
              </button>
            </div>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-cream/70">
              {event.rules.map((r) => <li key={r}>{r}</li>)}
            </ol>
            <p className="mt-3 text-xs text-cream/60">
              Coordinator: <a className="text-turquoise hover:text-saffron" href={`tel:${event.coordinator.phone.replace(/\s/g, '')}`}>{event.coordinator.name} · {event.coordinator.phone}</a>
            </p>
          </div>

          {step === 'detail' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <PriceBadge inHouse={event.inHouse} outhouse={event.outhouse} />
                {event.fee === 'per_user_team' && <span className="font-accent text-[11px] uppercase tracking-[0.16em] text-cream/60">× {headcount} members = ₹{total}</span>}
                {event.fee === 'flat_team' && <span className="font-accent text-[11px] uppercase tracking-[0.16em] text-cream/60">one fee, whole team</span>}
              </div>

              {teamEvent && (
                <div className="space-y-3">
                  <p className="font-accent text-[11px] uppercase tracking-[0.24em] text-saffron">
                    Team roster · you + {team.length} / max {event.teamMax}
                  </p>
                  {team.map((r, i) => (
                    <div key={i} className="flex gap-2">
                      <input className={field} placeholder="Teammate name" value={r.name} disabled={locked} onChange={(e) => setRow(i, { name: e.target.value })} />
                      <input className={field} placeholder="Teammate email" value={r.email} disabled={locked} onChange={(e) => setRow(i, { email: e.target.value })} />
                      <button type="button" disabled={locked} onClick={() => setTeam((t) => t.filter((_, j) => j !== i))} className="rounded-xl border border-rani/40 px-3 text-rani hover:bg-rani/10 disabled:opacity-40" aria-label="Remove teammate">✕</button>
                    </div>
                  ))}
                  {!locked && (
                    <button type="button" onClick={addRow} className="rounded-full border border-turquoise/50 px-4 py-1.5 font-accent text-[11px] font-bold uppercase tracking-[0.16em] text-turquoise hover:bg-turquoise/10">
                      + Add teammate
                    </button>
                  )}
                  <p className="text-[11px] text-cream/50">Teammates see this event on their dashboard once they register with the same email. Rosters lock after payment.</p>
                </div>
              )}
            </div>
          )}

          {step === 'pay' && (
            <div className="space-y-4">
              <p className="font-accent text-[11px] uppercase tracking-[0.24em] text-saffron">Checkout · ₹{total}</p>
              <div className="flex gap-2">
                {(['ccavenue', 'upi'] as const).map((m) => (
                  <button key={m} type="button" onClick={() => setMethod(m)} className={`rounded-full border px-4 py-1.5 font-accent text-[11px] font-bold uppercase tracking-[0.16em] ${method === m ? 'border-marigold bg-marigold/15 text-marigold' : 'border-sand/25 text-cream/60'}`}>
                    {m === 'ccavenue' ? 'CCAvenue' : 'UPI QR + UTR'}
                  </button>
                ))}
              </div>

              {method === 'upi' && (
                <div className="space-y-3">
                  <div className="glass-panel flex items-center gap-4 rounded-xl p-4">
                    <svg viewBox="0 0 21 21" className="h-24 w-24 shrink-0 rounded bg-desert-sand p-1" aria-hidden="true">
                      {Array.from({ length: 21 }).map((_, y) =>
                        Array.from({ length: 21 }).map((_, x) => {
                          const corner = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
                          const on = corner ? (x % 6 === 0 || y % 6 === 0 || (x > 1 && x < 5 && y > 1 && y < 5) || (x > 15 && x < 19 && y > 1 && y < 5) || (x > 1 && x < 5 && y > 15 && y < 19)) : ((x * 7 + y * 13 + x * y) % 3 === 0);
                          return on ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#1a1a2e" /> : null;
                        }),
                      )}
                    </svg>
                    <p className="text-[11px] leading-relaxed text-cream/60">Demo QR for layout. The live UPI ID and QR arrive with the finance team at launch.</p>
                  </div>
                  <input className={field} inputMode="numeric" maxLength={12} placeholder="12-digit UTR number" value={utr} onChange={(e) => setUtr(e.target.value.replace(/\D/g, ''))} />
                  <label className="block cursor-pointer rounded-xl border border-dashed border-sand/40 px-4 py-3 text-center font-accent text-[11px] uppercase tracking-[0.16em] text-cream/60 hover:border-saffron hover:text-saffron">
                    {shot ? `Attached: ${shot}` : 'Attach payment screenshot'}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => setShot(e.target.files?.[0]?.name ?? '')} />
                  </label>
                </div>
              )}

              {audience === 'outhouse' && (
                <input className={field} placeholder="CA referral code (optional)" value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} />
              )}
            </div>
          )}

          {step === 'done' && (
            <div className="glass-panel space-y-3 rounded-2xl border-l-4 border-l-turquoise p-6">
              <p className="font-display text-2xl text-desert-sand">
                {registration?.status === 'registered' && 'Registered. See you in the dunes.'}
                {registration?.status === 'verification' && 'Payment under verification.'}
                {registration?.status === 'paid' && 'Payment confirmed. Roster locked.'}
              </p>
              <p className="text-sm leading-relaxed text-cream/70">
                {registration?.status === 'verification'
                  ? 'The finance team matches your UTR and screenshot. Status flips to confirmed in My Caravan once verified.'
                  : teamEvent
                    ? 'Your roster is locked after payment, per fest rules. Teammates see the event once they register with the linked emails.'
                    : 'Your seat is held. Carry your gatepass ID on event day.'}
              </p>
              {registration?.team && registration.team.length > 0 && (
                <ul className="space-y-1 text-xs text-cream/60">
                  {registration.team.map((t) => <li key={t.email}>· {t.name} — {t.email}</li>)}
                </ul>
              )}
              <Link href="/dashboard" className="link-underline inline-block font-accent text-xs font-bold uppercase tracking-[0.2em] text-turquoise hover:text-saffron">
                Open My Caravan →
              </Link>
            </div>
          )}
        </div>

        <footer className="space-y-2 border-t border-sand/15 p-4 sm:p-5">
          {error && <p className="text-xs text-rani">{error}</p>}
          {step === 'detail' && (
            <button type="button" onClick={proceed} className="w-full rounded-full bg-marigold py-3 font-accent text-sm font-bold uppercase tracking-[0.2em] text-indigo transition hover:bg-saffron">
              {price === 0 ? 'Register free' : `Proceed to pay ₹${total}`}
            </button>
          )}
          {step === 'pay' && (
            <div className="flex gap-3">
              <button type="button" onClick={() => { setError(''); setStep('detail'); }} className="rounded-full border border-sand/30 px-5 py-3 font-accent text-xs font-bold uppercase tracking-[0.18em] text-cream/70 hover:border-saffron hover:text-saffron">
                Back
              </button>
              <button type="button" onClick={submitPayment} className="flex-1 rounded-full bg-marigold py-3 font-accent text-sm font-bold uppercase tracking-[0.2em] text-indigo transition hover:bg-saffron">
                {method === 'ccavenue' ? 'Pay via CCAvenue (demo)' : 'Submit for verification'}
              </button>
            </div>
          )}
          {step === 'done' && (
            <button type="button" onClick={onClose} className="w-full rounded-full border border-sand/30 py-3 font-accent text-xs font-bold uppercase tracking-[0.2em] text-cream/70 hover:border-saffron hover:text-saffron">
              Close
            </button>
          )}
        </footer>
      </aside>
    </div>
  );
}