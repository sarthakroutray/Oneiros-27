'use client';

import { useEffect, useRef, useState } from 'react';

function useCountUp(target: number, start: boolean, duration = 1400) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!start) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setVal(target); return; }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, start, duration]);
  return val;
}

export function LiveCounter() {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [gully, setGully] = useState(142);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const id = setInterval(() => setGully((g) => Math.max(80, g + (Math.random() > 0.5 ? 1 : -1) * Math.round(Math.random() * 3))), 2600);
    return () => clearInterval(id);
  }, [inView]);

  const registered = useCountUp(3204, inView);
  const footfall = useCountUp(15000, inView);

  const fmt = (n: number) => n.toLocaleString('en-IN');

  return (
    <div
      ref={ref}
      className="inline-flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-2xl border border-white/10 bg-ink/60 px-6 py-3 backdrop-blur-md"
      role="status"
      aria-live="polite"
    >
      <span className="flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-acid opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-acid" />
        </span>
        <span className="font-accent text-[11px] font-black uppercase tracking-[0.18em] text-paper/70">
          <span className="tabular-nums text-acid">{fmt(registered)}</span> registered
        </span>
      </span>
      <span className="hidden h-4 w-px bg-white/15 sm:block" />
      <span className="font-accent text-[11px] font-black uppercase tracking-[0.18em] text-paper/70">
        <span className="tabular-nums text-riso-orange">{fmt(footfall)}+</span> expected footfall
      </span>
      <span className="hidden h-4 w-px bg-white/15 sm:block" />
      <span className="font-accent text-[11px] font-black uppercase tracking-[0.18em] text-paper/70">
        <span className="tabular-nums text-riso-magenta">{gully}</span> in the gully now
      </span>
    </div>
  );
}