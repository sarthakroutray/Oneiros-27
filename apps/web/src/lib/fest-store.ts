'use client';

import { useEffect, useState } from 'react';
import { loadRegistrations, type Registration } from './events-data';
import { downloadBlob } from './downloads';

export const DAY_RATE = 499;
export type StayDay = '19' | '20' | '21';
export const FEST_DAYS: { key: StayDay; label: string }[] = [
  { key: '19', label: '19 Feb · Day 1' },
  { key: '20', label: '20 Feb · Day 2' },
  { key: '21', label: '21 Feb · Day 3' },
];

export type Wifi = { ssid: string; username: string; password: string };
export const DEMO_WIFI: Wifi = { ssid: 'ONEIROS-GUEST', username: 'ono27.guest42', password: 'demo-placeholder' };export type StayDoc = { name: string; status: 'pending' | 'verified' };
export type Stay = {
  days: StayDay[];
  eta: string;
  total: number;
  payment: 'unpaid' | 'verification' | 'paid';
  utr?: string;
  shot?: string;
  ref?: string;
  docs: StayDoc[];
  room?: string;
  wifi?: Wifi;
  checkedIn: boolean;
};

const STAY_KEY = 'oneiros27:stay';

export function notify(): void {
  window.dispatchEvent(new Event('oneiros:store'));
}

export function loadStay(): Stay | null {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(window.localStorage.getItem(STAY_KEY) ?? 'null') as Stay | null;
  } catch {
    return null;
  }
}

export function saveStay(stay: Stay): void {
  window.localStorage.setItem(STAY_KEY, JSON.stringify(stay));
  notify();
}

export function confirmStayPayment(): void {
  const s = loadStay();
  if (s) saveStay({ ...s, payment: 'paid' });
}

export function verifyStayDocs(): void {
  const s = loadStay();
  if (s) saveStay({ ...s, docs: s.docs.map((d) => ({ ...d, status: 'verified' as const })) });
}

export function assignRoomAndWifi(room?: string, wifi?: Wifi): void {
  const s = loadStay();
  if (s) saveStay({ ...s, room: room ?? s.room ?? 'B-214', wifi: wifi ?? s.wifi ?? DEMO_WIFI });
}

export function toggleStayCheckIn(): void {
  const s = loadStay();
  if (s) saveStay({ ...s, checkedIn: !s.checkedIn });
}

export type ChecklistItem = { label: string; done: boolean; hint: string };

export function gatepassChecklist(s: Stay | null): ChecklistItem[] {
  return [
    { label: 'Payment confirmed', done: !!s && s.payment === 'paid', hint: 'Hostel desk confirms UPI/UTR, or CCAvenue auto-confirms.' },
    { label: 'ID document uploaded', done: !!s && s.docs.length > 0, hint: 'Upload a College / Govt ID from the Stay page.' },
    { label: 'Documents verified', done: !!s && s.docs.length > 0 && s.docs.every((d) => d.status === 'verified'), hint: 'Hostel desk marks your ID verified.' },
    { label: 'Room assigned', done: !!s?.room, hint: 'Hostel desk assigns a room number.' },
    { label: 'Wi-Fi credentials assigned', done: !!s?.wifi, hint: 'Hostel desk assigns your captive-portal login.' },
  ];
}

export function gatepassReady(s: Stay | null): boolean {
  return gatepassChecklist(s).every((c) => c.done);
}

export function useFestStore(): { regs: Record<string, Registration>; stay: Stay | null } {
  const [regs, setRegs] = useState<Record<string, Registration>>({});
  const [stay, setStay] = useState<Stay | null>(null);
  useEffect(() => {
    const sync = () => {
      setRegs(loadRegistrations());
      setStay(loadStay());
    };
    sync();
    window.addEventListener('oneiros:store', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('oneiros:store', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return { regs, stay };
}

export type SeedStay = {
  id: string; name: string; email: string; days: string; eta: string;
  payment: 'paid' | 'verification'; docs: 'pending' | 'verified';
  room: string; wifi: boolean; checkin: boolean;
};
export const SEED_STAYS: SeedStay[] = [
  { id: 's1', name: 'Aditi Sharma', email: 'aditi@outlook.com', days: '19,20,21', eta: '09:30', payment: 'paid', docs: 'verified', room: 'G-204', wifi: true, checkin: true },
  { id: 's2', name: 'Rahul Verma', email: 'rahulv@gmail.com', days: '20,21', eta: '14:00', payment: 'verification', docs: 'pending', room: '', wifi: false, checkin: false },
  { id: 's3', name: 'Sneha Iyer', email: 'sneha.iyer@outlook.com', days: '19,20', eta: '11:15', payment: 'paid', docs: 'verified', room: 'G-118', wifi: true, checkin: false },
  { id: 's4', name: 'Karan Malhotra', email: 'karan.m@gmail.com', days: '21', eta: '16:45', payment: 'verification', docs: 'pending', room: '', wifi: false, checkin: false },
  { id: 's5', name: 'Priya Nair', email: 'priya.nair@outlook.com', days: '19,20,21', eta: '08:00', payment: 'paid', docs: 'verified', room: 'G-310', wifi: false, checkin: false },
  { id: 's6', name: 'Devansh Gupta', email: 'devansh.g@gmail.com', days: '20', eta: '19:30', payment: 'paid', docs: 'pending', room: '', wifi: false, checkin: false },
];

export type SeedReg = {
  id: string; name: string; email: string; eventId: string;
  audience: 'in_house' | 'outhouse'; fee: number; status: 'paid' | 'verification' | 'registered';
};
export const SEED_REGS: SeedReg[] = [
  { id: 'r1', name: 'Aditi Sharma', email: 'aditi@outlook.com', eventId: 'hackathon', audience: 'outhouse', fee: 499, status: 'paid' },
  { id: 'r2', name: 'Rahul Verma', email: 'rahulv@gmail.com', eventId: 'robowars', audience: 'outhouse', fee: 799, status: 'paid' },
  { id: 'r3', name: 'Sneha Iyer', email: 'sneha.iyer@outlook.com', eventId: 'dance-battle', audience: 'outhouse', fee: 599, status: 'paid' },
  { id: 'r4', name: 'Karan Malhotra', email: 'karan.m@gmail.com', eventId: 'code-duel', audience: 'outhouse', fee: 199, status: 'verification' },
  { id: 'r5', name: 'Priya Nair', email: 'priya.nair@outlook.com', eventId: 'mr-ms-oneiros', audience: 'outhouse', fee: 299, status: 'paid' },
  { id: 'r6', name: 'Devansh Gupta', email: 'devansh.g@gmail.com', eventId: 'box-cricket', audience: 'outhouse', fee: 699, status: 'verification' },
  { id: 'r7', name: 'Ishaan Rathore', email: 'ishaan.r@muj.manipal.edu', eventId: 'hackathon', audience: 'in_house', fee: 0, status: 'registered' },
  { id: 'r8', name: 'Meera Joshi', email: 'meera.j@muj.manipal.edu', eventId: 'open-mic', audience: 'in_house', fee: 0, status: 'registered' },
  { id: 'r9', name: 'Tanishq Bose', email: 'tanishq.b@muj.manipal.edu', eventId: 'treasure-hunt', audience: 'in_house', fee: 0, status: 'registered' },
];

export function csvDownload(filename: string, rows: (string | number)[][]): void {
  const body = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  downloadBlob(filename, new Blob([body], { type: 'text/csv;charset=utf-8' }));
}