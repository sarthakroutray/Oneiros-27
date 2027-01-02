'use client';

import { useEffect, useRef, useState } from 'react';

export type UxFlags = {
  reducedMotion: boolean;
  touch: boolean;
  lowPerf: boolean;
  narrow: boolean;
};

/** Single source of truth for "what kind of device is this?" */
export function useUxFlags(): UxFlags {
  const [flags, setFlags] = useState<UxFlags>({
    reducedMotion: false, touch: false, lowPerf: false, narrow: false,
  });

  useEffect(() => {
    const mqRM = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqTouch = window.matchMedia('(pointer: coarse)');
    const mqNarrow = window.matchMedia('(max-width: 767px)');
    const nav = navigator as Navigator & { deviceMemory?: number };
    const cores = navigator.hardwareConcurrency ?? 8;
    const lowPerf = (nav.deviceMemory ?? 8) <= 4 || cores <= 4;

    const read = () => setFlags({
      reducedMotion: mqRM.matches,
      touch: mqTouch.matches,
      lowPerf,
      narrow: mqNarrow.matches,
    });
    read();
    mqRM.addEventListener('change', read);
    mqTouch.addEventListener('change', read);
    mqNarrow.addEventListener('change', read);
    return () => {
      mqRM.removeEventListener('change', read);
      mqTouch.removeEventListener('change', read);
      mqNarrow.removeEventListener('change', read);
    };
  }, []);

  return flags;
}

/** IntersectionObserver that instantly shows content under reduced-motion. */
export function useInView<T extends HTMLElement>(threshold = 0.15) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, inView };
}

/**
 * The scroll "director": one normalized 0→1 progress for the whole page.
 * Feed this to the desert sun, the chapter rail, and section reveals so
 * they move as ONE choreography instead of three separate animations.
 */
export function usePageProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setP(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return p; // 0 = top (noon), 1 = bottom (midnight)
}