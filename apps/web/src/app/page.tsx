import Link from 'next/link';
import { CaravanSection } from '@/components/caravan-section';
import { CamelIcon } from '@/components/caravan-rail';
import { LivePulse } from '@/components/live-pulse';
import { ProniteSpotlight } from '@/components/pronite-spotlight';
import { JourneyMap } from '@/components/journey-map';
import { PriceBadge } from '@/components/price-badge';
import { Toran, FloatingLanterns, Countdown, MarqueeTicker, StatsStrip, StickerWall, PosterWall, CrowdSilhouette } from '@/components/fest-visuals';

const REAL_TOUR_URL = 'https://v1.panoskin.com/?tour=5f1aef29f3c94e38a84263d8';

const ROLES = [
  { name: 'Super Admin', body: 'Publishes events, map pins and barricades; verifies payments; exports master registration & finance sheets.' },
  { name: 'Hostel / Accommodation Admin', body: 'Verifies IDs, assigns rooms and Wi-Fi batches, unlocks gatepasses, logs check-ins, exports daily room lists.' },
  { name: 'DSW Admin (Read-Only)', body: 'End-to-end Outhouse booking visibility with export capability.' },
  { name: 'Club Portal (Read-Only)', body: 'Live registration counts and CSV for their own events only.' },
];

export default function HomePage() {
  return (
    <div className="relative">
      <section className="relative flex min-h-[92svh] flex-col items-center justify-center overflow-hidden px-5 pb-44 text-center sm:min-h-screen sm:px-6 sm:pb-64">
        <Toran className="absolute inset-x-0 top-0" />
        <FloatingLanterns />
        <div className="pointer-events-none absolute -bottom-56 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full backdrop-sun opacity-80" aria-hidden="true" />
        <svg viewBox="0 0 600 300" className="pointer-events-none absolute bottom-10 left-1/2 w-[min(90vw,44rem)] -translate-x-1/2" aria-hidden="true">
          {[140, 185, 230].map((r, i) => (
            <path key={r} d={`M${300 - r} 300 A${r} ${r} 0 0 1 ${300 + r} 300`} fill="none" stroke="var(--color-sand)" strokeWidth="1.5" opacity={0.16 - i * 0.04} />
          ))}
        </svg>
        <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-36 w-full" aria-hidden="true">
          <path fill="var(--color-charcoal)" opacity="0.85" d="M0 120c240-50 480 30 720 0s480-40 720-10v90H0Z" />
          <path fill="var(--color-indigo)" d="M0 160c320-30 640 20 960-5 180-15 340 5 480 0v45H0Z" />
        </svg>

        <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 animate-rise">
          <span className="-rotate-2 rounded-md bg-pinkcity px-2.5 py-1 font-accent text-[10px] font-bold uppercase tracking-[0.18em] text-indigo sticker">3 din · full vibe</span>
        </div>
        <p className="relative z-10 mt-4 font-display text-xl text-saffron animate-rise">पधारो म्हारे देस</p>

        <h1 className="relative z-10 mt-4 font-display text-6xl uppercase leading-[0.9] text-desert-sand poster-shadow sm:text-8xl lg:text-9xl animate-rise">
          Oneiros<span className="block text-4xl text-saffron sm:text-6xl lg:text-7xl">2027</span>
        </h1>

        <p className="relative z-10 mt-8 max-w-2xl font-serif text-lg italic text-cream/85 sm:text-xl animate-rise">
          Where the desert meets the divine - three days of culture, chaos and creation on a 156-acre sandstone campus.
        </p>

        <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-3 animate-rise">
          <PriceBadge inHouse={0} outhouse={249} />
          <span className="font-accent text-xs uppercase tracking-[0.16em] text-cream/60">In-House: free minor events · Outhouse: stay + Wi-Fi</span>
        </div>

        <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-4 animate-rise">
          <a href="#events-stop" className="rounded-full bg-marigold px-9 py-4 font-accent text-sm font-bold uppercase tracking-[0.2em] text-indigo transition hover:-translate-y-0.5 hover:bg-saffron">Begin the Journey</a>
          <Link href="/map" className="rounded-full border border-turquoise/60 px-7 py-4 font-accent text-sm font-bold uppercase tracking-[0.2em] text-turquoise transition hover:-translate-y-0.5 hover:bg-turquoise/10">Enter the 3D Map</Link>
          <a href={REAL_TOUR_URL} target="_blank" rel="noreferrer" className="link-underline font-accent text-xs font-semibold uppercase tracking-[0.2em] text-cream/70 hover:text-saffron">Real campus ↗</a>
        </div>

    
        <div className="relative z-10 mt-8 animate-rise">
          <p className="mb-3 font-accent text-[10px] uppercase tracking-[0.3em] text-cream/50">T-minus to the caravan</p>
          <Countdown />
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-6 overflow-hidden" aria-hidden="true">
          <div className="flex w-max gap-10 animate-caravan text-sand/70">
            {[0, 1, 2].map((i) => <CamelIcon key={i} className="h-10 w-14 animate-camel-walk" />)}
          </div>
        </div>
      </section>

      <MarqueeTicker items={['Pronites', 'Hackathon', 'Mr. & Ms. Oneiros', 'DJ Battle', 'Food Bazaar', 'Comedy Night', 'Dance Battles', 'Robowars', 'Star Nights']} />
      <MarqueeTicker reverse items={['Bas 3 din · pure chaos', 'Thar-core', 'Dhol > deadlines', 'No sleep club', 'Padharo mhare des', '156 acres of noise']} />

      <section className="bandhej border-b border-sand/15 bg-night-soft/70 py-10">
        <div className="mx-auto max-w-6xl space-y-8 px-6">
          <StatsStrip />
          <StickerWall />
        </div>
      </section>

      <CaravanSection id="poster-stop" eyebrow="Stop 01 · The Wall" title="Poster Drop" tone="rani">
        <p className="max-w-2xl leading-relaxed text-cream/75">Six drops, one desert. Hover to tilt, tap a sticker to raise the vibe meter.</p>
        <div className="mt-8"><PosterWall /></div>
      </CaravanSection>

      <CaravanSection id="events-stop" eyebrow="Stop 02 · The Dunes of Competition" title="Events" tone="marigold">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { name: 'Technical', body: 'Hackathons, robotics and coding duels in the Lecture Hall Complex atriums.' },
            { name: 'Cultural', body: 'Dance, drama, music and the Mr. & Ms. Oneiros crown under the golden dome.' },
            { name: 'Other', body: 'Sports on the big ground, talks, informal fun and bazaar crawls.' },
          ].map((cat) => (
            <div key={cat.name} className="glass-panel mirror-work poster-tilt rounded-2xl p-6">
              <h3 className="font-display text-2xl text-desert-sand">{cat.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cream/70">{cat.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-10"><LivePulse /></div>
        <Link href="/events" className="link-underline mt-8 inline-block font-accent text-sm font-semibold uppercase tracking-[0.2em] text-marigold hover:text-saffron">Browse all events & filters →</Link>
      </CaravanSection>

      <CaravanSection id="map-stop" eyebrow="Stop 03 · Navigate the Campus" title="Campus & GHS Map" tone="turquoise">
        <p className="max-w-2xl leading-relaxed text-cream/75">A live 3D sandstone twin of MUJ with 14 scene controls, four palettes, bloom, reflections and exportable frames.</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {['Venues & Stages', 'Facilities & GHS', 'Barricades & Entry Gates', 'Neon Thar palette', 'PNG export'].map((l) => (
            <span key={l} className="rounded-full border border-sand/30 bg-cream/5 px-4 py-1.5 font-accent text-[11px] font-semibold uppercase tracking-[0.16em] text-sand">{l}</span>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link href="/map" className="rounded-full bg-turquoise px-8 py-4 font-accent text-sm font-bold uppercase tracking-[0.2em] text-indigo transition hover:-translate-y-0.5 hover:bg-saffron">Enter the 3D Map</Link>
          <a href={REAL_TOUR_URL} target="_blank" rel="noreferrer" className="link-underline font-accent text-xs font-semibold uppercase tracking-[0.2em] text-turquoise hover:text-saffron">Official 360° tour ↗</a>
        </div>
      </CaravanSection>

      <CaravanSection id="pronites-stop" eyebrow="Stop 04 · Star Nights" title="Major Events" tone="rani">
        <ProniteSpotlight />
      </CaravanSection>

      <CaravanSection id="journey-stop" eyebrow="Stop 05 · The Route" title="Your 3-Day Caravan" tone="saffron">
        <JourneyMap />
      </CaravanSection>

      <CaravanSection id="admin-stop" eyebrow="Stop 06 · The Darbar" title="Governance & Access" tone="marigold">
        <div className="grid gap-4 sm:grid-cols-2">
          {ROLES.map((role) => (
            <div key={role.name} className="glass-panel poster-tilt rounded-2xl p-6">
              <h3 className="font-display text-xl text-desert-sand">{role.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cream/70">{role.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/admin" className="rounded-full border border-marigold/60 px-6 py-3 font-accent text-xs font-bold uppercase tracking-[0.2em] text-marigold transition hover:bg-marigold/10">Admin Overview</Link>
          <Link href="/dashboard" className="rounded-full border border-saffron/60 px-6 py-3 font-accent text-xs font-bold uppercase tracking-[0.2em] text-saffron transition hover:bg-saffron/10">My Caravan</Link>
        </div>
      </CaravanSection>

      <div className="relative"><CrowdSilhouette /></div>

      <footer className="relative border-t border-sand/20 px-6 py-12 lg:px-16">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-3 text-marigold">
            <CamelIcon className="h-8 w-11" />
            <div>
              <p className="font-display text-lg text-desert-sand">Oneiros 2027</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-5 font-accent text-xs font-semibold uppercase tracking-[0.2em] text-cream/60">
            <Link href="/events" className="link-underline hover:text-marigold">Events</Link>
            <Link href="/map" className="link-underline hover:text-marigold">Map</Link>
            <Link href="/dashboard" className="link-underline hover:text-marigold">My Caravan</Link>
            <Link href="/admin" className="link-underline hover:text-marigold">Admin</Link>
          </div>
        </div>
        <div className="leheriya mx-auto mt-10 h-3 max-w-6xl opacity-30" aria-hidden="true" />
      </footer>
    </div>
  );
}