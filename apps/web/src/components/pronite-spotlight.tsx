import Link from 'next/link';

const PRONITES = [
  { day: 'Day 01', date: '19 Feb', artist: 'The Desert Echoes', genre: 'Indie / Fusion', vibe: 'Opening Ceremony & Cultural Night', color: 'from-ember/30 to-night' },
  { day: 'Day 02', date: '20 Feb', artist: 'Neon Mirage', genre: 'EDM / Electronic', vibe: 'The Great DJ Battle', color: 'from-plum/40 to-night' },
  { day: 'Day 03', date: '21 Feb', artist: 'Grand Finale (TBA)', genre: 'Bollywood / Sufi', vibe: 'The Star Night Pronite', color: 'from-rani/30 to-night' },
];

export function ProniteSpotlight() {
  return (
    <div className="space-y-6">
      {PRONITES.map((pronite, i) => (
        <Link
          key={i}
          href="/events"
          className={`group relative block overflow-hidden rounded-3xl bg-gradient-to-r ${pronite.color} border border-cream/10 p-8 sm:p-12 transition-all duration-500 hover:border-ember/50 hover:shadow-[0_0_60px_rgba(224,102,46,0.15)]`}
        >
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-4 mb-3">
                <span className="font-mono text-xs uppercase tracking-widest text-cream/60">{pronite.day}</span>
                <span className="h-px w-12 bg-cream/30" />
                <span className="font-mono text-xs uppercase tracking-widest text-saffron">{pronite.date}</span>
              </div>
              <h3 className="font-display text-4xl sm:text-6xl uppercase text-cream leading-none mb-2 group-hover:translate-x-2 transition-transform duration-500">
                {pronite.artist}
              </h3>
              <p className="font-serif text-lg text-cream/70 italic">{pronite.genre} · {pronite.vibe}</p>
            </div>
            
            <div className="flex-shrink-0">
              {/* FIX: Changed hover to acid/ink for guaranteed high contrast. Arrow will never disappear again. */}
              <div className="w-16 h-16 rounded-full border border-cream/30 flex items-center justify-center group-hover:bg-acid group-hover:border-acid transition-all duration-500">
                <svg className="w-6 h-6 text-cream group-hover:text-ink transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </div>
            </div>
          </div>

          <div className="absolute top-0 right-0 w-1/2 h-full opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none">
            <div className="absolute inset-0 backdrop-halftone" />
          </div>
        </Link>
      ))}
    </div>
  );
}