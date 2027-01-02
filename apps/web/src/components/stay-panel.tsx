'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAudience } from '@/lib/audience-context';
import { gatepassChecklist, gatepassReady, useFestStore } from '@/lib/fest-store';
import { downloadGatepass, gatepassId } from '@/lib/gatepass-pdf';

export function StayPanel() {
  const { audience } = useAudience();
  const { stay } = useFestStore();
  const [copied, setCopied] = useState<string | null>(null);
  const [issued, setIssued] = useState(false);
  const checklist = gatepassChecklist(stay);
  const ready = gatepassReady(stay);

  const copy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      setCopied(null);
    }
  };

  const issue = () => {
    if (!stay || !ready) return;
    downloadGatepass(stay);
    setIssued(true);
    setTimeout(() => setIssued(false), 3000);
  };

  return (
    <div className="space-y-4">
      <p className="font-accent text-xs uppercase tracking-[0.16em] text-cream/70">Stay and gatepass (demo data)</p>
      {audience === 'outhouse' ? (
        <>
          <div className="glass-panel rounded-2xl p-5">
            <p className="font-accent text-[11px] uppercase tracking-[0.24em] text-saffron">GHS Stay</p>
            {!stay ? (
              <>
                <p className="mt-2 text-sm text-cream/70">No stay booked yet. Per-day flat rate, ID upload, room & Wi-Fi assignment, then gatepass.</p>
                <Link href="/accommodation" className="mt-4 inline-block rounded-full bg-marigold px-6 py-2.5 font-accent text-xs font-bold uppercase tracking-[0.18em] text-indigo hover:bg-saffron">Book stay</Link>
              </>
            ) : (
              <>
                <p className="mt-2 text-sm text-cream/75">{stay.days.join(', ')} Feb · ETA {stay.eta} · ₹{stay.total}</p>
                <p className={`mt-1 font-accent text-[11px] uppercase tracking-[0.18em] ${stay.payment === 'paid' ? 'text-turquoise' : 'text-saffron'}`}>
                  {stay.payment === 'paid' ? 'Payment confirmed' : stay.payment === 'verification' ? 'Payment under verification' : 'Payment pending'}
                </p>
                <Link href="/accommodation" className="link-underline mt-3 inline-block font-accent text-[11px] font-semibold uppercase tracking-[0.16em] text-turquoise hover:text-saffron">Manage stay</Link>
              </>
            )}
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="font-accent text-[11px] uppercase tracking-[0.24em] text-turquoise">Gatepass</p>
              {stay && ready && <span className="font-accent text-[10px] uppercase tracking-[0.16em] text-cream/45">{gatepassId(stay)}</span>}
            </div>
            <ul className="mt-3 space-y-1.5 text-xs">
              {checklist.map((c) => (
                <li key={c.label} className={c.done ? 'text-turquoise' : 'text-cream/50'}>
                  <span className="mr-1">{c.done ? '✓' : '○'}</span>{c.label}
                  {!c.done && <span className="block pl-4 text-[10px] leading-relaxed text-cream/35">{c.hint}</span>}
                </li>
              ))}
            </ul>
            <button type="button" onClick={issue} disabled={!ready}
              className="mt-4 w-full rounded-full bg-turquoise py-2.5 font-accent text-[11px] font-bold uppercase tracking-[0.18em] text-indigo transition hover:bg-saffron disabled:cursor-not-allowed disabled:bg-cream/10 disabled:text-cream/40">
              {issued ? 'Gatepass downloaded ✓' : ready ? 'Download gatepass PDF' : 'Locked — complete the steps above'}
            </button>
            {!ready && (
              <p className="mt-2 text-[11px] leading-relaxed text-cream/50">
                Desk actions live in <Link href="/admin" className="text-turquoise hover:text-saffron">Admin → Hostel / Accommodation</Link> in this demo.
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="glass-panel rounded-2xl border-l-4 border-l-saffron p-5">
          <p className="font-accent text-[11px] uppercase tracking-[0.24em] text-saffron">Accommodation</p>
          <p className="mt-2 text-sm text-cream/70">Hidden for In-House participants — you already live here. Switch to Outhouse from the rail toggle to preview the visitor stay flow.</p>
        </div>
      )}

      <div className="glass-panel rounded-2xl p-5">
        <p className="font-accent text-[11px] uppercase tracking-[0.24em] text-turquoise">Personal Wi-Fi card</p>
        {stay?.wifi ? (
          <div className="mt-3 space-y-2">
            {(Object.entries(stay.wifi) as [string, string][]).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-3 rounded-xl border border-cream/15 bg-indigo/60 px-3 py-2">
                <div>
                  <p className="font-accent text-[10px] uppercase tracking-[0.22em] text-cream/50">{k}</p>
                  <p className="font-accent text-sm font-semibold text-desert-sand">{v}</p>
                </div>
                <button type="button" onClick={() => copy(k, v)} className={`rounded-full border px-3 py-1 font-accent text-[10px] font-bold uppercase tracking-[0.14em] ${copied === k ? 'border-turquoise text-turquoise' : 'border-saffron/50 text-saffron hover:bg-saffron/10'}`}>
                  {copied === k ? 'Copied ✓' : 'Copy'}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-cream/60">Locked until the Hostel desk assigns your captive-portal login after ID verification.</p>
        )}
      </div>
    </div>
  );
}
