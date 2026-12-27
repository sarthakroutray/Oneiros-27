'use client';

import { useAudience } from '@/lib/audience-context';
import { useIntro } from '@/lib/intro-context';
import type { AudienceType } from '@oneiros/shared';
import { useEffect, useState } from 'react';
import { useScrollLock } from '@/lib/use-scroll-lock';

const ONBOARDED_KEY = 'oneiros27:audience-onboarded';

const OPTIONS: { value: AudienceType; tag: string; title: string; blurb: string }[] = [
  {
    value: 'in_house',
    tag: 'MUJ Students',
    title: 'In-House',
    blurb: 'In-house pricing & free eligibility, Outlook email verification, and internal campus routes.',
  },
  {
    value: 'outhouse',
    tag: 'External Visitors',
    title: 'Outhouse',
    blurb: 'External pricing, accommodation booking, CA referral codes, and visitor entry gates.',
  },
];

export function AudienceOnboarding() {
  const { setAudience } = useAudience();
  const { finished } = useIntro();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!finished) return;
    if (!window.localStorage.getItem(ONBOARDED_KEY)) setOpen(true);
  }, [finished]);

  useScrollLock(open);

  const choose = (value: AudienceType) => {
    setAudience(value);
    window.localStorage.setItem(ONBOARDED_KEY, value);
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-[90] grid place-items-center bg-night/80 p-4 backdrop-blur-sm"
    >
      <div className="glass-panel animate-rise w-full max-w-lg rounded-3xl p-8 sm:p-10">
        <p className="font-accent text-[11px] font-semibold uppercase tracking-[0.3em] text-ember">
          Welcome to Oneiros 2027
        </p>
        <h2 id="onboarding-title" className="mt-3 font-display text-4xl uppercase leading-none text-cream sm:text-5xl">
          Choose your path
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-cream/70">
          Your choice tailors pricing, accommodation, map highlights, and sign-in across the whole
          site. You can switch anytime from the rail toggle.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => choose(opt.value)}
              className="group rounded-2xl border border-cream/15 bg-cream/5 p-5 text-left transition duration-300 hover:-translate-y-1 hover:border-ember/70 hover:bg-cream/10 focus-visible:border-ember"
            >
              <p className="font-accent text-[10px] font-semibold uppercase tracking-[0.25em] text-cream/60 transition-colors group-hover:text-ember">
                {opt.tag}
              </p>
              <p className="mt-2 font-serif text-xl font-semibold text-cream">{opt.title}</p>
              <p className="mt-2 text-xs leading-relaxed text-cream/70">{opt.blurb}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}