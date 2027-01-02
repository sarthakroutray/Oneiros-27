'use client';

import { useAudience } from '@/lib/audience-context';

type PriceBadgeProps = {
  /** In-House price in whole ₹; 0 = free eligibility. */
  inHouse: number;
  /** Outhouse price in whole ₹; 0 = free. */
  outhouse: number;
  className?: string;
};

export function PriceBadge({ inHouse, outhouse, className = '' }: PriceBadgeProps) {
  const { audience } = useAudience();
  const price = audience === 'outhouse' ? outhouse : inHouse;
  const label = audience === 'outhouse' ? 'Outhouse rate' : 'In-House rate';

  if (price <= 0) {
    return (
      <span
        className={`inline-flex items-center gap-2 rounded-full border border-oasis/40 bg-oasis/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-oasis ${className}`}
      >
        Free · {label}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-ember/40 bg-ember/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-ember ${className}`}
    >
      ₹{price} · {label}
    </span>
  );
}