'use client';

import { useAudience } from '@/lib/audience-context';
import type { AudienceType } from '@oneiros/shared';

const OPTIONS: { value: AudienceType; label: string; full: string }[] = [
  { value: 'in_house', label: 'In-House', full: 'In-House (MUJ students)' },
  { value: 'outhouse', label: 'Outhouse', full: 'Outhouse (external visitors)' },
];

export function AudienceToggle() {
  const { audience, setAudience } = useAudience();
  const index = audience === 'in_house' ? 0 : 1;

  return (
    <div
      role="group"
      aria-label="Participant type"
      className="relative inline-grid w-full max-w-44 grid-cols-2 rounded-full border border-indigo/20 bg-desert-sand p-0.5 font-accent text-[11px] font-bold uppercase tracking-[0.08em] shadow-[0_2px_0_0_var(--color-indigo)]"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0.5 left-0.5 w-[calc(50%-0.125rem)] rounded-full bg-indigo transition-transform duration-300 ease-out"
        style={{ transform: `translateX(${index * 100}%)` }}
      />
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          title={opt.full}
          aria-pressed={audience === opt.value}
          onClick={() => setAudience(opt.value)}
          className={`relative z-10 truncate rounded-full px-2 py-1 transition-colors duration-300 ${
            audience === opt.value ? 'text-desert-sand' : 'text-indigo/60 hover:text-indigo'
          }`}
        >
          {opt.label}
          <span className="sr-only"> — {opt.full}</span>
        </button>
      ))}
    </div>
  );
}