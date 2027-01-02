'use client';

import { useState } from 'react';
import { Magnetic } from './kinetic';

export function IgniteButton() {
  const [count, setCount] = useState(0);
  const fire = () => {
    window.dispatchEvent(new Event('oneiros:ignite'));
    setCount((c) => c + 1);
  };
  return (
    <Magnetic strength={12}>
      <button
        type="button"
        onClick={fire}
        className="group relative block overflow-hidden rounded-full bg-gradient-to-r from-pinkcity via-rani to-marigold px-9 py-4 font-accent text-sm font-black uppercase tracking-[0.22em] text-indigo transition active:scale-95"
      >
        <span className="relative z-10">{count === 0 ? 'Ignite the finale ✦' : `Again · ${count} bursts`}</span>
        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      </button>
    </Magnetic>
  );
}