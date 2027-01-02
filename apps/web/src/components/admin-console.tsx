'use client';

import { useState } from 'react';
import { EVENTS, verifyRegistrationPayment } from '@/lib/events-data';
import {
  assignRoomAndWifi, confirmStayPayment, csvDownload, DEMO_WIFI, notify,
  SEED_REGS, SEED_STAYS, toggleStayCheckIn, useFestStore, verifyStayDocs,
  type SeedReg, type SeedStay,
} from '@/lib/fest-store';

type Role = 'super' | 'hostel' | 'dsw' | 'club';
const ROLES: { key: Role; label: string }[] = [
  { key: 'super', label: 'Super Admin' },
  { key: 'hostel', label: 'Hostel / Accommodation' },
  { key: 'dsw', label: 'DSW (Read-Only)' },
  { key: 'club', label: 'Club Portal (Read-Only)' },
];

const th = 'px-3 py-2 text-left font-accent text-[10px] uppercase tracking-[0.2em] text-saffron';
const td = 'px-3 py-2 text-xs text-cream/75 align-middle';
const act = 'rounded-full border border-turquoise/50 px-3 py-1 font-accent text-[10px] font-bold uppercase tracking-[0.12em] text-turquoise transition hover:bg-turquoise/10 disabled:cursor-not-allowed disabled:opacity-30';
const actHot = 'rounded-full border border-marigold px-3 py-1 font-accent text-[10px] font-bold uppercase tracking-[0.12em] text-marigold transition hover:bg-marigold/15 disabled:cursor-not-allowed disabled:opacity-30';

export function AdminConsole() {
  const { regs, stay } = useFestStore();
  const [role, setRole] = useState<Role>('hostel');
  const [seeds, setSeeds] = useState<SeedStay[]>(SEED_STAYS);
  const [seedRegs, setSeedRegs] = useState<SeedReg[]>(SEED_REGS);
  const [clubEvent, setClubEvent] = useState(EVENTS[0].id);
  const [batch, setBatch] = useState<{ username: string; password: string }[]>([]);
  const [flash, setFlash] = useState('');

  const ping = (msg: string) => {
    setFlash(msg);
    setTimeout(() => setFlash(''), 2500);
  };

  const patchSeed = (id: string, patch: Partial<SeedStay>) =>
    setSeeds((s) => s.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const nextCred = () => {
    const cred = batch[0];
    if (cred) setBatch((b) => b.slice(1));
    return cred;
  };

  const parseBatch = (text: string) => {
    const rows = text.split(/\r?\n/).map((l) => l.split(',').map((c) => c.trim())).filter((r) => r.length >= 2 && r[0]);
    setBatch(rows.map(([username, password]) => ({ username, password })));
    ping(`${rows.length} Wi-Fi credentials loaded`);
  };

  const regRows: (string | number)[][] = [
    ['Name', 'Email', 'Event', 'Audience', 'Fee (INR)', 'Status'],
    ...seedRegs.map((r) => [r.name, r.email, EVENTS.find((e) => e.id === r.eventId)?.name ?? r.eventId, r.audience, r.fee, r.status]),
    ...Object.values(regs).map((r) => ['You (demo session)', 'demo@session.local', EVENTS.find((e) => e.id === r.eventId)?.name ?? r.eventId, 'current audience', r.status === 'paid' ? 'paid' : r.status, r.status]),
  ];

  const stayRows: (string | number)[][] = [
    ['Name', 'Email', 'Days', 'ETA', 'Payment', 'Docs', 'Room', 'Wi-Fi', 'Check-in'],
    ...(stay ? [['You (demo session)', 'demo@session.local', stay.days.join(','), stay.eta, stay.payment, stay.docs.length ? (stay.docs.every((d) => d.status === 'verified') ? 'verified' : 'pending') : 'none', stay.room ?? '-', stay.wifi ? 'assigned' : '-', stay.checkedIn ? 'yes' : 'no'] as (string | number)[]] : []),
    ...seeds.map((s) => [s.name, s.email, s.days, s.eta, s.payment, s.docs, s.room || '-', s.wifi ? 'assigned' : '-', s.checkin ? 'yes' : 'no']),
  ];

  const clubRegs = seedRegs.filter((r) => r.eventId === clubEvent);
  const localClub = regs[clubEvent];
  const clubCount = clubRegs.length + (localClub ? 1 + localClub.team.length : 0);
  const pendingPayments = Object.values(regs).filter((r) => r.status === 'verification').length + seedRegs.filter((r) => r.status === 'verification').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {ROLES.map((r) => (
          <button key={r.key} type="button" onClick={() => setRole(r.key)} className={`rounded-full border px-4 py-2 font-accent text-[11px] font-bold uppercase tracking-[0.14em] transition ${role === r.key ? 'border-marigold bg-marigold/15 text-marigold' : 'border-sand/25 text-cream/60 hover:border-saffron hover:text-saffron'}`}>
            {r.label}
          </button>
        ))}
      </div>

      {flash && (
        <p className="rounded-xl border border-turquoise/40 bg-turquoise/10 px-4 py-2 font-accent text-[11px] uppercase tracking-[0.16em] text-turquoise">{flash}</p>
      )}

      {role === 'super' && (
        <div className="glass-panel overflow-x-auto rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
            <p className="font-accent text-[11px] uppercase tracking-[0.24em] text-saffron">
              Master registrations & finance · {pendingPayments} awaiting verification
            </p>
            <button type="button" onClick={() => csvDownload('oneiros-registrations.csv', regRows)} className={act}>Export CSV</button>
          </div>
          <table className="w-full min-w-[760px]">
            <thead>
              <tr className="border-b border-cream/15">
                {regRows[0].map((h) => <th key={h} className={th}>{h}</th>)}
                <th className={th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {seedRegs.map((r) => (
                <tr key={r.id} className="border-b border-cream/10">
                  <td className={td}>{r.name}</td>
                  <td className={td}>{r.email}</td>
                  <td className={td}>{EVENTS.find((e) => e.id === r.eventId)?.name ?? r.eventId}</td>
                  <td className={td}>{r.audience}</td>
                  <td className={td}>{r.fee}</td>
                  <td className={`${td} ${r.status === 'verification' ? 'text-saffron' : 'text-turquoise'}`}>{r.status}</td>
                  <td className={td}>
                    <button type="button" disabled={r.status !== 'verification'} className={actHot}
                      onClick={() => { setSeedRegs((s) => s.map((x) => x.id === r.id ? { ...x, status: 'paid' } : x)); ping(`Payment verified for ${r.name}`); }}>
                      Verify payment
                    </button>
                  </td>
                </tr>
              ))}
              {Object.values(regs).map((r) => (
                <tr key={r.eventId} className="border-b border-cream/10 last:border-0">
                  <td className={td}>You (demo session)</td>
                  <td className={td}>demo@session.local</td>
                  <td className={td}>{EVENTS.find((e) => e.id === r.eventId)?.name ?? r.eventId}</td>
                  <td className={td}>current audience</td>
                  <td className={td}>{r.status === 'paid' ? 'paid' : r.status}</td>
                  <td className={`${td} ${r.status === 'verification' ? 'text-saffron' : 'text-turquoise'}`}>{r.status}</td>
                  <td className={td}>
                    <button type="button" disabled={r.status !== 'verification'} className={actHot}
                      onClick={() => { verifyRegistrationPayment(r.eventId); notify(); ping('Your event payment is now confirmed'); }}>
                      Verify payment
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(role === 'hostel' || role === 'dsw') && (
        <div className="space-y-4">
          {role === 'hostel' && (
            <div className="glass-panel flex flex-wrap items-center gap-4 rounded-2xl p-4">
              <label className="cursor-pointer rounded-full border border-saffron/50 px-4 py-2 font-accent text-[11px] font-bold uppercase tracking-[0.14em] text-saffron hover:bg-saffron/10">
                Bulk-upload IT Wi-Fi CSV ({batch.length} loaded)
                <input type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void f.text().then(parseBatch); }} />
              </label>
              <p className="text-[11px] text-cream/50">Format: username,password per line. Consumed one per assignment.</p>
            </div>
          )}
          <div className="glass-panel overflow-x-auto rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
              <p className="font-accent text-[11px] uppercase tracking-[0.24em] text-saffron">Outhouse stays {role === 'dsw' && '· read-only'}</p>
              <button type="button" onClick={() => csvDownload('oneiros-stays.csv', stayRows)} className={act}>Export CSV</button>
            </div>
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-cream/15">
                  {stayRows[0].map((h) => <th key={h} className={th}>{h}</th>)}
                  {role === 'hostel' && <th className={th}>Desk actions</th>}
                </tr>
              </thead>
              <tbody>
                {stay && (
                  <tr className="border-b border-cream/10 bg-marigold/5">
                    <td className={td}>You (demo session)</td>
                    <td className={td}>demo@session.local</td>
                    <td className={td}>{stay.days.join(',')}</td>
                    <td className={td}>{stay.eta}</td>
                    <td className={`${td} ${stay.payment === 'paid' ? 'text-turquoise' : 'text-saffron'}`}>{stay.payment}</td>
                    <td className={td}>{stay.docs.length ? (stay.docs.every((d) => d.status === 'verified') ? 'verified' : 'pending') : 'none'}</td>
                    <td className={td}>{stay.room ?? '-'}</td>
                    <td className={td}>{stay.wifi ? 'assigned' : '-'}</td>
                    <td className={td}>{stay.checkedIn ? 'yes' : 'no'}</td>
                    {role === 'hostel' && (
                      <td className={`${td} space-x-2 whitespace-nowrap`}>
                        <button type="button" className={actHot} disabled={stay.payment === 'paid'}
                          onClick={() => { confirmStayPayment(); ping('Stay payment confirmed'); }}>Confirm payment</button>
                        <button type="button" className={act} disabled={stay.docs.length === 0 || stay.docs.every((d) => d.status === 'verified')}
                          onClick={() => { verifyStayDocs(); ping('ID documents verified'); }}>Verify docs</button>
                        <button type="button" className={act} disabled={!!stay.room && !!stay.wifi}
                          onClick={() => { const c = nextCred(); assignRoomAndWifi(undefined, c ? { ssid: DEMO_WIFI.ssid, ...c } : undefined); ping('Room and Wi-Fi assigned'); }}>Assign room+Wi-Fi</button>
                        <button type="button" className={act}
                          onClick={() => { toggleStayCheckIn(); ping(stay.checkedIn ? 'Check-in reverted' : 'Guest checked in'); }}>{stay.checkedIn ? 'Undo check-in' : 'Check-in'}</button>
                      </td>
                    )}
                  </tr>
                )}
                {seeds.map((s) => (
                  <tr key={s.id} className="border-b border-cream/10 last:border-0">
                    <td className={td}>{s.name}</td><td className={td}>{s.email}</td><td className={td}>{s.days}</td>
                    <td className={td}>{s.eta}</td>
                    <td className={`${td} ${s.payment === 'paid' ? 'text-turquoise' : 'text-saffron'}`}>{s.payment}</td>
                    <td className={td}>{s.docs}</td><td className={td}>{s.room || '-'}</td>
                    <td className={td}>{s.wifi ? 'assigned' : '-'}</td><td className={td}>{s.checkin ? 'yes' : 'no'}</td>
                    {role === 'hostel' && (
                      <td className={`${td} space-x-2 whitespace-nowrap`}>
                        <button type="button" className={actHot} disabled={s.payment === 'paid'}
                          onClick={() => { patchSeed(s.id, { payment: 'paid' }); ping(`Payment confirmed for ${s.name}`); }}>Confirm payment</button>
                        <button type="button" className={act} disabled={s.docs === 'verified'}
                          onClick={() => { patchSeed(s.id, { docs: 'verified' }); ping(`Docs verified for ${s.name}`); }}>Verify docs</button>
                        <button type="button" className={act} disabled={!!s.room && s.wifi}
                          onClick={() => { nextCred(); patchSeed(s.id, { room: s.room || `B-${100 + Number(s.id.slice(1))}`, wifi: true }); ping(`Room + Wi-Fi assigned to ${s.name}`); }}>Assign</button>
                        <button type="button" className={act}
                          onClick={() => { patchSeed(s.id, { checkin: !s.checkin }); ping(s.checkin ? `Check-in reverted for ${s.name}` : `${s.name} checked in`); }}>{s.checkin ? 'Undo' : 'Check-in'}</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {!stay && role === 'hostel' && (
              <p className="pt-3 text-[11px] text-cream/50">No local session stay yet — book one from the Stay page to see your own row here.</p>
            )}
          </div>
        </div>
      )}

      {role === 'club' && (
        <div className="glass-panel space-y-4 rounded-2xl p-5">
          <div className="flex flex-wrap items-center gap-3">
            <select value={clubEvent} onChange={(e) => setClubEvent(e.target.value)} className="rounded-xl border border-sand/30 bg-indigo px-3 py-2 font-accent text-xs text-desert-sand focus:border-marigold focus:outline-none">
              {EVENTS.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
            <p className="font-display text-2xl text-desert-sand">{clubCount} participants</p>
            <button type="button" className={act} onClick={() => csvDownload(`club-${clubEvent}.csv`, [['Name', 'Email', 'Status'], ...clubRegs.map((r) => [r.name, r.email, r.status]), ...(localClub ? [['You (demo session)', 'demo@session.local', localClub.status], ...localClub.team.map((t) => [t.name, t.email, 'teammate'])] : [])])}>Export CSV</button>
          </div>
          <ul className="space-y-1 text-xs text-cream/70">
            {clubRegs.map((r) => <li key={r.email}>· {r.name} — {r.email} ({r.status})</li>)}
            {localClub && <li>· You (demo session) — {localClub.status}{localClub.team.map((t) => ` · ${t.name}`)}</li>}
          </ul>
          <p className="text-[11px] text-cream/50">Clubs see counts and participant details for their own events only. No payment data, no editing.</p>
        </div>
      )}
    </div>
  );
}