type RoutePlaceholderProps = {
  eyebrow: string;
  title: string;
  body: string;
  points?: string[];
};

export function RoutePlaceholder({ eyebrow, title, body, points = [] }: RoutePlaceholderProps) {
  return (
    <section className="animate-rise mx-auto max-w-6xl space-y-8 px-6 py-16 lg:px-16">
      <div className="space-y-4">
        <p className="font-accent text-xs font-semibold uppercase tracking-[0.32em] text-marigold">{eyebrow}</p>
        <h1 className="font-display text-4xl font-bold uppercase leading-tight text-desert-sand sm:text-6xl">{title}</h1>
        <p className="max-w-2xl leading-relaxed text-cream/70">{body}</p>
      </div>

      {points.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {points.map((point, i) => (
            <li key={point} className="glass-panel mirror-work rounded-2xl p-4 transition duration-300 hover:-translate-y-0.5 hover:border-marigold/60">
              <p className="font-accent text-[10px] font-semibold tracking-[0.25em] text-saffron">
                {String(i + 1).padStart(2, '0')}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-cream/80">{point}</p>
            </li>
          ))}
        </ul>
      )}

      <p className="font-accent text-[10px] uppercase tracking-[0.25em] text-cream/40">
        Shell live · interior in production by route owners
      </p>
    </section>
  );
}