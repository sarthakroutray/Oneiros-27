'use client';

import { useEffect } from 'react';

let locks = 0;
let prevHtml = '';
let prevBody = '';

export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    if (locks === 0) {
      prevHtml = document.documentElement.style.overflow;
      prevBody = document.body.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    }
    locks += 1;
    return () => {
      locks -= 1;
      if (locks === 0) {
        document.documentElement.style.overflow = prevHtml;
        document.body.style.overflow = prevBody;
      }
    };
  }, [active]);
}