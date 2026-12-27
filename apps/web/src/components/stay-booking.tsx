'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAudience } from '@/lib/audience-context';
import { DAY_RATE, FEST_DAYS, gatepassChecklist, saveStay, useFestStore, type StayDay } from '@/lib/fest-store';

export function StayBooking() {
  const { audience } = useAudience();
  const { stay } = useFestStore();
  const [days, setDays] = useState<StayDay[]>(stay?.days ?? ['19', '20', '21']);
  const [eta, setEta] = useState(stay?.eta ?? '12:00');
  const [method, setMethod] = useState<'ccavenue' | 'upi'>('ccavenue');
  const [utr, setUtr] = useState('');
  const [shot, setShot] = useState('');
  const [error, setError] = useState('');

  if (audience === 'in_house') {
    return (
      <div className="glass-panel rounded-2xl border-l-4 border-l-saffron p-8">
        <p className="font-display text-2xl text-desert-sand">Stays are Outhouse-only.</p>
        <p className="mt-2 max-w-xl text-sm text-cream/70">In-House participants already have campus housing. Flip the rail toggle to Outhouse to preview the visitor booking flow.</p>
      </div>
    );
  }

  const total = days.length * DAY_RATE;
  const unpaid = !stay || stay.payment === 'unpaid';

  const book = () => {
    if (days.length === 0) { setError('Pick at least one fest day.'); return; }
    if (!eta) { setError('Set your estimated arrival time.'); return; }
    if (method === 'upi') {
      if (!/^\d{12}$/.test(utr)) { setError('UTR must be exactly 12 digits.'); return; }
      if (!shot) { setError('Attach the payment screenshot.'); return; }
    }
    setError('');
    saveStay({
      days, eta, total,
      payment: method === 'upi' ? 'verification' : 'paid',
      utr: method === 'upi' ? utr : undefined,
      shot: method === 'upi' ? shot : undefined,
      docs: stay?.docs ?? [],
      room: stay?.room, wifi: stay?.wifi, checkedIn: stay?.checkedIn ?? false,
    });
  };

  const addDoc = (name: string) => {
    if (!stay || !name) return;
    saveStay({ ...stay, docs: [...stay.docs, { name, status: 'pending' }] });
  };

  const field = 'w-full rounded-xl border border-sand/30 bg-indigo px-3 py-2 text-sm text-desert-sand focus:border-marigold focus:outline-none';

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <p className="font-accent text-[11px] uppercase tracking-[0.24em] text-saffron">Book days · ₹{DAY_RATE}/day flat</p>
        <div className="flex flex-wrap gap-2">
          {FEST_DAYS.map((d) => (
            <button key={d.key} type="button" aria-pressed={days.includes(d.key)} disabled={!unpaid}
              onClick={() => setDays((s) => s.includes(d.key) ? s.filter((x) => x !== d.key) : [...s, d.key].sort())}
              className={`rounded-full border px-4 py-2 font-accent text-xs font-bold uppercase tracking-[0.14em] transition disabled:opacity-50 ${days.includes(d.key) ? 'border-marigold bg-marigold/15 text-marigold' : 'border-sand/25 text-cream/60'}`}>
              {d.label}
            </button>
          ))}
        </div>
        <label className="block font-accent text-[11px] uppercase tracking-[0.2em] text-cream/60">
          Estimated arrival (IST)
          <input type="time" value={eta} disabled={!unpaid} onChange={(e) => setEta(e.target.value)} className={`${field} mt-2 disabled:opacity-50`} />
        </label>
        <p className="font-display text-3xl text-desert-sand">₹{stay?.total ?? total}</p>

        {unpaid ? (
          <>
            <div className="flex gap-2">
              {(['ccavenue', 'upi'] as const).map((m) => (
                <button key={m} type="button" onClick={() => setMethod(m)} className={`rounded-full border px-4 py-1.5 font-accent text-[11px] font-bold uppercase tracking-[0.14em] ${method === m ? 'border-marigold bg-marigold/15 text-marigold' : 'border-sand/25 text-cream/60'}`}>
                  {m === 'ccavenue' ? 'CCAvenue' : 'UPI QR + UTR'}
                </button>
              ))}
            </div>
            {method === 'upi' && (
              <>
                <input className={field} inputMode="numeric" maxLength={12} placeholder="12-digit UTR" value={utr} onChange={(e) => setUtr(e.target.value.replace(/\D/g, ''))} />
                <label className="block cursor-pointer rounded-xl border border-dashed border-sand/40 px-4 py-3 text-center font-accent text-[11px] uppercase tracking-[0.14em] text-cream/60 hover:border-saffron hover:text-saffron">
                  {shot ? `Attached: ${shot}` : 'Attach payment screenshot'}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setShot(e.target.files?.[0]?.name ?? '')} />
                </label>
              </>
            )}
            {error && <p className="text-xs text-rani">{error}</p>}
            <button type="button" onClick={book} className="w-full rounded-full bg-marigold py-3 font-accent text-sm font-bold uppercase tracking-[0.2em] text-indigo hover:bg-saffron">
              {method === 'ccavenue' ? `Pay ₹${total} via CCAvenue (demo)` : 'Submit for verification'}
            </button>
            <p className="text-[11px] leading-relaxed text-cream/45">
              CCAvenue auto-confirms in this demo. UPI submissions stay pending until the Hostel desk confirms the UTR.
            </p>
          </>
        ) : (
          <div className={`rounded-xl border px-4 py-3 ${stay?.payment === 'paid' ? 'border-turquoise/40 bg-turquoise/10' : 'border-saffron/40 bg-saffron/10'}`}>
            <p className={`font-accent text-[11px] font-bold uppercase tracking-[0.18em] ${stay?.payment === 'paid' ? 'text-turquoise' : 'text-saffron'}`}>
              {stay?.payment === 'paid' ? 'Payment confirmed' : 'Payment under verification'}
            </p>
            {stay?.utr && <p className="mt-1 font-accent text-[11px] text-cream/55">UTR {stay.utr}</p>}
            {stay?.payment === 'verification' && (
              <p className="mt-2 text-[11px] leading-relaxed text-cream/60">
                Next: the Hostel desk confirms your UTR in <Link href="/admin" className="text-turquoise hover:text-saffron">Admin → Hostel / Accommodation → Confirm payment</Link>. Your gatepass unlocks once payment, ID verification and room assignment are all done.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="glass-panel rounded-2xl p-6">
          <p className="font-accent text-[11px] uppercase tracking-[0.24em] text-saffron">ID documents</p>
          {!stay ? (
            <p className="mt-2 text-sm text-cream/60">Book first; uploads open after payment.</p>
          ) : (
            <>
              <label className="mt-3 block cursor-pointer rounded-xl border border-dashed border-sand/40 px-4 py-3 text-center font-accent text-[11px] uppercase tracking-[0.14em] text-cream/60 hover:border-saffron hover:text-saffron">
                Upload College / Govt ID
                <input type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => addDoc(e.target.files?.[0]?.name ?? '')} />
              </label>
              <ul className="mt-3 space-y-1 text-xs">
                {stay.docs.length === 0 && <li className="text-cream/45">No documents uploaded yet.</li>}
                {stay.docs.map((d) => (
                  <li key={d.name} className={d.status === 'verified' ? 'text-turquoise' : 'text-cream/60'}>
                    {d.status === 'verified' ? '✓' : '○'} {d.name} — {d.status}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <p className="font-accent text-[11px] uppercase tracking-[0.24em] text-turquoise">Gatepass readiness</p>
          <ul className="mt-3 space-y-1.5 text-xs">
            {gatepassChecklist(stay).map((c) => (
              <li key={c.label} className={c.done ? 'text-turquoise' : 'text-cream/45'}>
                <span className="mr-1">{c.done ? '✓' : '○'}</span>{c.label}
                {!c.done && <span className="block pl-4 text-[10px] leading-relaxed text-cream/35">{c.hint}</span>}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] leading-relaxed text-cream/50">
            Desk actions live in <Link href="/admin" className="text-turquoise hover:text-saffron">Admin → Hostel / Accommodation</Link>. In production only staff hold those powers.
          </p>
          <Link href="/dashboard" className="link-underline mt-3 inline-block font-accent text-[11px] font-bold uppercase tracking-[0.18em] text-turquoise hover:text-saffron">Back to My Caravan →</Link>
        </div>
      </div>
    </div>
  );
}