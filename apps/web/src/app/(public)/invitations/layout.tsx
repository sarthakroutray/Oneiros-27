import type { ReactNode } from 'react';

export default function InvitationsLayout({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6">{children}</div>;
}
