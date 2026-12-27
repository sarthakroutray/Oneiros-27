'use client';

import { useAudience } from '@/lib/audience-context';
import Link from 'next/link';

export function HeroSection() {
  const { audience } = useAudience();

  return (
    <section className="relative flex min-h-[90vh] flex-col items-center justify-center overflow-hidden px-6 text-center">
      {/* Glowing Desert Sun/Moon Orb */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-gradient-to-b from-ember/40 via-rust/20 to-transparent blur-3xl pointer-events-none" />
      
      <p className="relative z-10 font-mono text-xs uppercase tracking-[0.4em] text-saffron mb-6 animate-rise">
        Manipal University Jaipur Presents
      </p>
      
      <h1 className="relative z-10 font-display text-7xl sm:text-8xl md:text-9xl uppercase leading-[0.85] tracking-tight text-cream poster-shadow animate-rise">
        Oneiros
        <span className="block text-5xl sm:text-6xl md:text-7xl mt-4 text-ember">2027</span>
      </h1>
      
      <p className="relative z-10 mt-8 max-w-xl font-serif text-lg sm:text-xl text-cream/80 italic animate-rise">
        Where the desert meets the divine. A 3-day caravan of culture, chaos, and creation.
      </p>

      {/* Dynamic Spec-Compliant Copy */}
      <p className="relative z-10 mt-4 font-mono text-xs uppercase tracking-widest text-cream/50 animate-rise">
        {audience === 'outhouse' 
          ? '🎟️ Outhouse Pass: Includes accommodation & all minor events' 
          : '🏛️ In-House: Free entry to all minor events for MUJ students'}
      </p>

      <div className="relative z-10 mt-12 flex flex-wrap justify-center gap-4 animate-rise">
        <Link href="/events" className="px-8 py-4 bg-ember text-night font-mono font-bold uppercase tracking-widest rounded-full hover:bg-saffron transition-all duration-300 hover:scale-105 shadow-[0_0_30px_rgba(224,102,46,0.4)]">
          Explore the Dunes
        </Link>
        <Link href="/dashboard" className="px-8 py-4 border border-cream/30 text-cream font-mono font-bold uppercase tracking-widest rounded-full hover:bg-cream/10 hover:border-cream transition-all duration-300">
          My Caravan
        </Link>
      </div>
      
      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
        <span className="font-mono text-[10px] uppercase tracking-widest text-cream/50">Scroll to begin</span>
        <svg className="w-5 h-5 text-cream/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
      </div>
    </section>
  );
}