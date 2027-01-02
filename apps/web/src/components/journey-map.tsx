const ITINERARY = [
  { day: '01', title: 'The Awakening', desc: 'Inauguration, Minor Events Begin, Cultural Showcases, and the Opening Pronite.' },
  { day: '02', title: 'The Mirage', desc: 'Technical Hackathons, Workshops, DJ Night, Food Fest, and Outhouse Check-ins.' },
  { day: '03', title: 'The Oasis', desc: 'Finals, Comedy Night, Grand Pronite, and the Closing Ceremony.' },
];

export function JourneyMap() {
  return (
    <div className="relative">
      <div className="absolute left-8 sm:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-ember via-saffron to-rani sm:-translate-x-1/2" />
      <div className="space-y-16">
        {ITINERARY.map((stop, i) => (
          <div key={i} className={`relative flex items-center gap-8 sm:gap-16 ${i % 2 === 0 ? 'sm:flex-row' : 'sm:flex-row-reverse'}`}>
            <div className="absolute left-8 sm:left-1/2 w-4 h-4 rounded-full bg-ember border-4 border-night sm:-translate-x-1/2 z-10 shadow-[0_0_15px_rgba(224,102,46,0.6)]" />
            <div className={`ml-20 sm:ml-0 sm:w-[calc(50%-4rem)] glass-panel rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ember/50 ${i % 2 === 0 ? 'sm:text-right' : 'sm:text-left'}`}>
              <span className="font-display text-5xl text-ember/40 leading-none block mb-2">{stop.day}</span>
              <h3 className="font-serif text-2xl text-cream mb-2">{stop.title}</h3>
              <p className="text-sm text-cream/70 leading-relaxed">{stop.desc}</p>
            </div>
            <div className="hidden sm:block sm:w-[calc(50%-4rem)]" />
          </div>
        ))}
      </div>
    </div>
  );
}