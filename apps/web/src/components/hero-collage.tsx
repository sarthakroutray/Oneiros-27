'use client';

import { useEffect, useRef } from 'react';

const TEAR = (() => {
  const pts: string[] = ['M0,0', 'H1'];
  for (let i = 24; i >= 0; i--) {
    const x = i / 24;
    const y = 0.942 + (i % 2 ? 0.014 : -0.009) + Math.sin(i * 1.7) * 0.006;
    pts.push(`L${x.toFixed(4)},${y.toFixed(4)}`);
  }
  pts.push('Z');
  return pts.join(' ');
})();

function Star({ className, size = 44 }: { className?: string; size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} className={className} aria-hidden="true">
      <path d="M20 0 Q23 17 40 20 Q23 23 20 40 Q17 23 0 20 Q17 17 20 0Z" fill="currentColor" />
    </svg>
  );
}

export function HeroCollage() {
  const ghost = useRef<HTMLSpanElement>(null);
  const halftone = useRef<HTMLDivElement>(null);
  const stickerA = useRef<HTMLDivElement>(null);
  const stickerB = useRef<HTMLDivElement>(null);
  const tapeA = useRef<HTMLSpanElement>(null);
  const tapeB = useRef<HTMLSpanElement>(null);
  const stars = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const apply = () => {
      const vh = window.innerHeight || 1;
      const t = Math.min(1, Math.max(0, window.scrollY / vh)); // 0 at top → 1 when hero exits
      if (ghost.current) ghost.current.style.transform = `translate(-50%, calc(-50% + ${t * 120}px)) scale(${1 + t * 0.08})`;
      if (halftone.current) halftone.current.style.transform = `rotate(-6deg) translateY(${t * -60}px)`;
      if (stickerA.current) stickerA.current.style.transform = `translateY(${t * -70}px) rotate(${-7 + t * 6}deg)`;
      if (stickerB.current) stickerB.current.style.transform = `translateY(${t * -110}px) rotate(${6 - t * 8}deg)`;
      if (tapeA.current) tapeA.current.style.transform = `rotate(-12deg) translateY(${t * -40}px)`;
      if (tapeB.current) tapeB.current.style.transform = `rotate(9deg) translateY(${t * -55}px)`;
      if (stars.current) stars.current.style.transform = `translateY(${t * -30}px)`;
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (window.scrollY < window.innerHeight * 1.2) apply();
      });
    };
    apply();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <svg width="0" height="0" className="absolute">
        <defs>
          <clipPath id="heroTear" clipPathUnits="objectBoundingBox">
            <path d={TEAR} />
          </clipPath>
        </defs>
      </svg>

      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(var(--color-paper) 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

      <div className="absolute inset-0" style={{ clipPath: 'url(#heroTear)' }}>
        <span ref={ghost} className="ghost-type absolute left-1/2 top-[46%] whitespace-nowrap font-display text-[26vw] leading-none text-paper/10 will-change-transform">
          ONEIROS
        </span>

        <div ref={halftone} className="halftone-field absolute inset-x-0 top-[38%] h-[34%] opacity-20 will-change-transform" />

        <div ref={stickerA} className="sticker-cut absolute left-[5%] top-[20%] w-[clamp(132px,17vw,244px)] border-4 border-paper will-change-transform">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/oneiros-genz-poster.png" alt="" className="block w-full" />
        </div>
        <div ref={stickerB} className="sticker-cut absolute right-[6%] top-[13%] w-[clamp(140px,19vw,282px)] border-4 border-paper will-change-transform">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/dance_2.jpeg" alt="" className="block w-full" />
        </div>

        <span ref={tapeA} className="tape absolute left-[13%] top-[17%] h-7 w-28 will-change-transform" />
        <span ref={tapeB} className="tape absolute right-[14%] top-[10%] h-7 w-24 will-change-transform" />

        <div ref={stars} className="absolute inset-0 will-change-transform">
          <Star className="absolute left-[24%] top-[12%] animate-twinkle-star text-acid" size={40} />
          <Star className="absolute right-[26%] top-[40%] animate-twinkle-star text-paper" size={26} />
          <Star className="absolute left-[16%] bottom-[26%] animate-twinkle-star text-riso-magenta" size={32} />
          <Star className="absolute right-[10%] bottom-[32%] animate-twinkle-star text-riso-orange" size={22} />
        </div>
      </div>
    </div>
  );
}