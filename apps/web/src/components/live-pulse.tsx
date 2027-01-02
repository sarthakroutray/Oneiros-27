'use client';

import { PriceBadge } from './price-badge';

const LIVE_EVENTS = [
  { id: 1, name: 'Mr. & Ms. Oneiros', venue: 'Main Stage', time: 'Live Now', inHouse: 0, outhouse: 199, category: 'Cultural' },
  { id: 2, name: 'Hackathon Finals', venue: 'Tech Block 4', time: 'In 2h', inHouse: 0, outhouse: 499, category: 'Technical' },
  { id: 3, name: 'Stand-up Comedy', venue: 'Amphitheatre', time: '8:00 PM', inHouse: 0, outhouse: 299, category: 'Other' },
];

export function LivePulse() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rani opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-rani"></span>
          </span>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-rani">The Pulse · Live Now & Up Next</p>
        </div>
        <h2 className="font-display text-4xl sm:text-5xl uppercase text-cream mb-12">
          What's happening in the desert
        </h2>

        <div className="grid gap-6 md:grid-cols-3">
          {LIVE_EVENTS.map((event) => (
            <div key={event.id} className="glass-panel group rounded-2xl p-6 transition-all duration-300 hover:-translate-y-2 hover:border-ember/50 cursor-pointer">
              <div className="flex justify-between items-start mb-4">
                <span className="font-mono text-[10px] uppercase tracking-widest text-saffron bg-saffron/10 px-2 py-1 rounded">
                  {event.category}
                </span>
                <span className="font-mono text-xs text-cream/60">{event.time}</span>
              </div>
              <h3 className="font-serif text-2xl text-cream mb-2 group-hover:text-ember transition-colors">
                {event.name}
              </h3>
              <p className="text-sm text-cream/60 mb-6 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                {event.venue}
              </p>
              {/* FIX #3: Stacked layout so PriceBadge and Enter don't fight for space */}
              <div className="pt-4 border-t border-cream/10 flex flex-col gap-3">
                <PriceBadge inHouse={event.inHouse} outhouse={event.outhouse} />
                <span className="font-mono text-xs text-ember self-start opacity-0 group-hover:opacity-100 transition-opacity">
                  Enter →
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}