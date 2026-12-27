'use client';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="font-accent text-xs font-semibold uppercase tracking-[0.4em] text-rani">Sandstorm hit this page</p>
      <h1 className="font-display text-4xl text-desert-sand sm:text-6xl">Something broke mid-caravan.</h1>
      <p className="max-w-md text-sm leading-relaxed text-cream/70">
        The rest of the festival is fine. Retry this stop, or head back to Start.
      </p>
      <button type="button" onClick={reset} className="rounded-full bg-marigold px-8 py-3 font-accent text-sm font-bold uppercase tracking-[0.2em] text-indigo transition hover:bg-saffron">
        Retry this stop
      </button>
    </div>
  );
}