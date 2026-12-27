import Link from 'next/link';
import { CamelIcon } from '@/components/caravan-rail';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-6 text-center">
      <CamelIcon className="h-16 w-24 animate-camel-walk text-marigold" />
      <p className="font-accent text-xs font-semibold uppercase tracking-[0.4em] text-saffron">Lost in the dunes</p>
      <h1 className="font-display text-6xl text-desert-sand poster-shadow sm:text-8xl">404</h1>
      <p className="max-w-md text-sm leading-relaxed text-cream/70">
        This caravan stop doesn't exist. The trail back to the festival is right below.
      </p>
      <Link href="/" className="rounded-full bg-marigold px-8 py-3 font-accent text-sm font-bold uppercase tracking-[0.2em] text-indigo transition hover:bg-saffron">
        Return to Start
      </Link>
    </div>
  );
}