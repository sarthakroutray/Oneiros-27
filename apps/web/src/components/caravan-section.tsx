'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

const TONES = {
  marigold: 'text-marigold',
  rani: 'text-rani',
  turquoise: 'text-turquoise',
  saffron: 'text-saffron',
} as const;

type CaravanSectionProps = {
  id: string;
  eyebrow: string;
  title: string;
  tone?: keyof typeof TONES;
  children: ReactNode;
};

export function CaravanSection({ id, eyebrow, title, tone = 'marigold', children }: CaravanSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const duneA = useRef<HTMLDivElement>(null);
  const duneB = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const frame = useRef(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);

    const onScroll = () => {
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
        if (duneA.current) duneA.current.style.transform = `translate3d(0, ${offset * 40}px, 0)`;
        if (duneB.current) duneB.current.style.transform = `translate3d(0, ${offset * -24}px, 0)`;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame.current);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <section
      id={id}
      ref={sectionRef}
      className="relative flex min-h-[72svh] flex-col justify-center overflow-hidden px-5 py-16 sm:min-h-screen sm:px-6 sm:py-24 lg:px-16"
    >
      <div ref={duneA} className="pointer-events-none absolute inset-x-0 bottom-0 opacity-25" aria-hidden="true">
        <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className="h-32 w-full sm:h-56">
          <path fill="var(--color-sand)" d="M0 140c240-60 480 40 720 10s480-50 720-10v80H0Z" />
        </svg>
      </div>
      <div ref={duneB} className="pointer-events-none absolute inset-x-0 bottom-0 opacity-30" aria-hidden="true">
        <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className="h-24 w-full sm:h-40">
          <path fill="var(--color-charcoal)" d="M0 150c260-40 520 30 780 0s460-30 660 0v50H0Z" />
        </svg>
      </div>
      <div className="pointer-events-none absolute right-4 top-16 h-28 w-28 rounded-full backdrop-sun opacity-20 blur-2xl animate-float sm:right-6 sm:top-24 sm:h-40 sm:w-40" aria-hidden="true" />

      <div
        className={`relative z-10 mx-auto w-full max-w-6xl transition-all duration-700 ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
        }`}
      >
        <div className={`mb-5 sm:mb-6 ${TONES[tone]}`}>
          <svg viewBox="0 0 240 120" preserveAspectRatio="none" className="h-10 w-32 opacity-30 sm:h-14 sm:w-60" fill="currentColor" aria-hidden="true">
            <path d="M0 120V84h14v-10a6 6 0 0 1 12 0v10h16V64h12v-8a5 5 0 0 1 10 0v8h12v20h18V50h14v-9a6 6 0 0 1 12 0v9h14v34h18V64h12v-8a5 5 0 0 1 10 0v8h12v20h16V84h14v-10a6 6 0 0 1 12 0v10h14V120Z" />
            {[30, 62, 94, 126, 158, 190].map((x) => (
              <rect key={x} x={x} y={96} width={7} height={14} rx={3.5} fill="#1a1a2e" />
            ))}
            {[46, 78, 110, 142, 174].map((x) => (
              <rect key={x} x={x} y={72} width={6} height={12} rx={3} fill="#1a1a2e" />
            ))}
            <circle cx="120" cy="34" r="6" />
            <rect x="118.5" y="20" width="3" height="10" />
          </svg>
          <p className="mt-3 font-accent text-[10px] font-semibold uppercase tracking-[0.3em] sm:text-xs">{eyebrow}</p>
          <h2 className="mt-2 font-display text-3xl font-bold leading-tight text-desert-sand sm:text-6xl">{title}</h2>
        </div>

        {children}
      </div>

      <div className="block-print-border pointer-events-none absolute inset-x-0 bottom-0 h-8 opacity-25 sm:h-10" aria-hidden="true" />
    </section>
  );
}