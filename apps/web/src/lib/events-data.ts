export type EventCategory = 'technical' | 'cultural' | 'other';
export type FeeModel = 'free_solo' | 'paid_solo' | 'flat_team' | 'per_user_team';
export type Tone = 'marigold' | 'rani' | 'turquoise' | 'saffron';

export type FestEvent = {
  id: string;
  name: string;
  category: EventCategory;
  tag: string;
  desc: string;
  day: string;
  time: string;
  venueId: string;
  venueName: string;
  prize: string;
  fee: FeeModel;
  inHouse: number;
  outhouse: number;
  teamMin?: number;
  teamMax?: number;
  tone: Tone;
  rules: string[];
  coordinator: { name: string; phone: string };
};

export const EVENTS: FestEvent[] = [
  { id: 'hackathon', name: 'Thar Hackathon 24h', category: 'technical', tag: 'Hackathon', desc: 'Build against real campus problems in 24 hours. Mentors from industry, midnight chai, demo jury at dawn.', day: '19 Feb', time: '10:00 → next day 10:00', venueId: 'lhc', venueName: 'Lecture Hall Complex · 3 Atriums', prize: '₹1,00,000 pool', fee: 'per_user_team', inHouse: 0, outhouse: 499, teamMin: 2, teamMax: 4, tone: 'marigold', rules: ['Teams of 2-4; all members must register with the email used here.', 'Code written during the window only; open-source libraries allowed.', 'Final demo is 5 minutes + 3 minutes jury Q&A.'], coordinator: { name: 'Aarav Mehta', phone: '+91 90000 00001' } },
  { id: 'robowars', name: 'Robowars: Iron Dunes', category: 'technical', tag: 'Robotics', desc: '8 kg bots, arena sand, last chassis standing. Safety inspection mandatory before bracket.', day: '20 Feb', time: '14:00', venueId: 'ab3', venueName: 'Academic Block 3 · Auditorium forecourt', prize: '₹60,000 pool', fee: 'flat_team', inHouse: 0, outhouse: 799, teamMin: 2, teamMax: 5, tone: 'rani', rules: ['Bot weight cap 8 kg with 10% tolerance.', 'No flame, liquid or projectile weapons.', 'Arena entry only after safety sticker is issued.'], coordinator: { name: 'Ishita Rao', phone: '+91 90000 00002' } },
  { id: 'code-duel', name: 'Code Duel: Mirage Sprint', category: 'technical', tag: 'Competitive', desc: '1v1 algorithmic duels on a live bracket. Three rounds, escalating difficulty, crowd scoreboard.', day: '19 Feb', time: '16:00', venueId: 'lhc', venueName: 'Lecture Hall Complex · Lab 2', prize: '₹15,000 pool', fee: 'paid_solo', inHouse: 0, outhouse: 199, tone: 'turquoise', rules: ['Solo entry; laptop with your own editor setup.', 'Standard library only; no network access during rounds.', 'Ties broken by submission time.'], coordinator: { name: 'Kabir Singh', phone: '+91 90000 00003' } },
  { id: 'ai-workshop', name: 'Workshop: GenAI in the Desert', category: 'technical', tag: 'Workshop', desc: 'Hands-on session shipping a small agent end-to-end. Bring a laptop; seats capped at 60.', day: '20 Feb', time: '11:00', venueId: 'lhc', venueName: 'Lecture Hall Complex · Atrium Jodhpur', prize: 'Certificates + swag', fee: 'paid_solo', inHouse: 0, outhouse: 349, tone: 'saffron', rules: ['Seat confirmed only after payment verification.', 'Laptop required; install list mailed 48h prior.', 'No refunds after the session kit is issued.'], coordinator: { name: 'Dr. N. Iyer', phone: '+91 90000 00004' } },
  { id: 'dance-battle', name: 'Ghoomar to Groove: Dance Battle', category: 'cultural', tag: 'Dance', desc: 'Crews fuse folk and street. Two rounds: themed fusion, then open cypher.', day: '19 Feb', time: '18:00', venueId: 'main-stage', venueName: 'Pronite Ground · Main Stage', prize: '₹50,000 pool', fee: 'flat_team', inHouse: 0, outhouse: 599, teamMin: 2, teamMax: 8, tone: 'rani', rules: ['Crew size 2-8; one substitution allowed before round 1.', 'Track submitted 24h prior in MP3.', 'Props must clear the stage in 30 seconds.'], coordinator: { name: 'Meera Choudhary', phone: '+91 90000 00005' } },
  { id: 'mr-ms-oneiros', name: 'Mr. & Ms. Oneiros', category: 'cultural', tag: 'Flagship', desc: 'The crown of the fest: talent, wit and runway under the golden dome lights.', day: '20 Feb', time: '19:00', venueId: 'main-stage', venueName: 'Pronite Ground · Main Stage', prize: 'Crown + ₹25,000', fee: 'paid_solo', inHouse: 0, outhouse: 299, tone: 'marigold', rules: ['Solo entry; one round of talent and one of improvisation.', 'Audience vote carries 30% weight.', 'Backstage call 90 minutes before showtime.'], coordinator: { name: 'Rohan Vaish', phone: '+91 90000 00006' } },
  { id: 'battle-of-bands', name: 'Battle of Bands: Sandstorm', category: 'cultural', tag: 'Music', desc: 'Six bands, one desert night. Originals score higher; backline provided.', day: '20 Feb', time: '17:00', venueId: 'old-aud', venueName: 'Old Auditorium', prize: '₹40,000 + studio slot', fee: 'flat_team', inHouse: 0, outhouse: 899, teamMin: 3, teamMax: 6, tone: 'turquoise', rules: ['Set length 12 minutes including changeover.', 'Drums and PA provided; bring instruments and cables.', 'One original composition minimum.'], coordinator: { name: 'Ananya Bhatt', phone: '+91 90000 00007' } },
  { id: 'open-mic', name: 'Open Mic: Chai & Shayari', category: 'cultural', tag: 'Literary', desc: 'Five minutes of poetry, stand-up or song at the chai corner. Sign-up on the spot.', day: '19 Feb', time: '17:00', venueId: 'food', venueName: 'Food Bazaar & Chai Point', prize: 'Open stage', fee: 'free_solo', inHouse: 0, outhouse: 0, tone: 'saffron', rules: ['Five-minute slot; bell at four.', 'Content must stay campus-appropriate.', 'Slots first-come at the desk.'], coordinator: { name: 'Zoya Khan', phone: '+91 90000 00008' } },
  { id: 'box-cricket', name: 'Box Cricket: Turf Wars', category: 'other', tag: 'Sports', desc: 'Six-a-side tennis-ball cricket inside the net arena. League plus knockouts.', day: '19 Feb', time: '09:00', venueId: 'sports', venueName: 'Sports Ground & Courts', prize: '₹20,000 pool', fee: 'flat_team', inHouse: 0, outhouse: 699, teamMin: 5, teamMax: 11, tone: 'marigold', rules: ['Six on field; rolling substitutes allowed.', 'Two overs per innings in league stage.', 'Umpire decision is final.'], coordinator: { name: 'Dev Pratap', phone: '+91 90000 00009' } },
  { id: 'founder-talk', name: 'Fireside: Founders from Rajasthan', category: 'other', tag: 'Talks', desc: 'Three founders on building from Jaipur for the world. Open Q&A.', day: '20 Feb', time: '15:00', venueId: 'ab3', venueName: 'Academic Block 3 · Auditorium', prize: 'Open entry', fee: 'free_solo', inHouse: 0, outhouse: 0, tone: 'turquoise', rules: ['Seating first-come; doors close at capacity.', 'Questions via the mic queue only.', 'Recording allowed for personal use.'], coordinator: { name: 'Prof. S. Menon', phone: '+91 90000 00010' } },
  { id: 'treasure-hunt', name: 'Treasure Hunt: Lost Haveli', category: 'other', tag: 'Informal', desc: 'Clues across the sandstone campus, riddles in Marwari and English, one locked chest.', day: '21 Feb', time: '10:00', venueId: 'vista', venueName: 'Central Vista & Grand Staircase', prize: '₹10,000 chest', fee: 'per_user_team', inHouse: 0, outhouse: 149, teamMin: 2, teamMax: 4, tone: 'saffron', rules: ['Stay on open campus routes; barricaded zones are out of play.', 'No vehicles; phones allowed for photos only.', 'Chest opens only with all four seals.'], coordinator: { name: 'Tanvi Joshi', phone: '+91 90000 00011' } },
  { id: 'comedy-night', name: 'Comedy Night: Desert Dry', category: 'other', tag: 'Informal', desc: 'Four comics, one dry night. Front rows warned.', day: '21 Feb', time: '20:00', venueId: 'old-aud', venueName: 'Old Auditorium', prize: 'Headline slot', fee: 'paid_solo', inHouse: 0, outhouse: 249, tone: 'rani', rules: ['Entry until house-full; no re-entry.', 'Phones silenced; no flash photography.', '18+ content advisory for the headline set.'], coordinator: { name: 'Aditya Kulshreshtha', phone: '+91 90000 00012' } },
];

export type Registration = {
  eventId: string;
  status: 'registered' | 'verification' | 'paid';
  team: { name: string; email: string }[];
  utr?: string;
  ref?: string;
  at: number;
};

const REG_KEY = 'oneiros27:registrations';

export function loadRegistrations(): Record<string, Registration> {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(window.localStorage.getItem(REG_KEY) ?? '{}') as Record<string, Registration>;
  } catch {
    return {};
  }
}

export function saveRegistration(reg: Registration): Record<string, Registration> {
  const all = loadRegistrations();
  all[reg.eventId] = reg;
  window.localStorage.setItem(REG_KEY, JSON.stringify(all));
  return all;
}

export function priceFor(ev: FestEvent, audience: 'in_house' | 'outhouse'): number {
  return audience === 'outhouse' ? ev.outhouse : ev.inHouse;
}

export function isTeam(ev: FestEvent): boolean {
  return ev.fee === 'flat_team' || ev.fee === 'per_user_team';
}

export function removeRegistration(eventId: string): Record<string, Registration> {
  const all = loadRegistrations();
  delete all[eventId];
  window.localStorage.setItem(REG_KEY, JSON.stringify(all));
  return all;
}

export function verifyRegistrationPayment(eventId: string): Record<string, Registration> {
  const all = loadRegistrations();
  const reg = all[eventId];
  if (reg) {
    all[eventId] = { ...reg, status: 'paid' };
    window.localStorage.setItem(REG_KEY, JSON.stringify(all));
  }
  return all;
}