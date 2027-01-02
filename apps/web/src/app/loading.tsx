export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5">
      <svg viewBox="0 0 100 100" className="h-20 w-20 animate-rangoli" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, i) => (
          <ellipse
            key={i}
            cx="50"
            cy="26"
            rx="7"
            ry="16"
            fill="none"
            stroke="#FF6B35"
            strokeWidth="2"
            transform={`rotate(${i * 45} 50 50)`}
          />
        ))}
        <circle cx="50" cy="50" r="7" fill="#E63946" />
        <circle cx="50" cy="50" r="44" fill="none" stroke="#E9C46A" strokeWidth="1.5" strokeDasharray="4 6" />
      </svg>
      <p className="font-accent text-xs font-semibold uppercase tracking-[0.34em] text-saffron">
        Preparing your caravan…
      </p>
    </div>
  );
}