import Link from 'next/link';
import { CamelIcon } from '@/components/caravan-rail';
import { Arrival } from '@/components/arrival';
import { LivePulse } from '@/components/live-pulse';
import { ProniteSpotlight } from '@/components/pronite-spotlight';
import { JourneyMap } from '@/components/journey-map';
import { StatsStrip, StickerWall, CrowdSilhouette } from '@/components/fest-visuals';
import { KineticText, Reveal, Magnetic, TiltCard, VelocityMarquee } from '@/components/kinetic';
import { IgniteButton } from '@/components/ignite-button';
import { PosterCaravan } from '@/components/poster-caravan';

const REAL_TOUR_URL = 'https://v1.panoskin.com/';

const ROLES = [
  { name: 'Super Admin', body: 'Publishes events, map pins and barricades; verifies payments; exports master registration & finance sheets.' },
  { name: 'Hostel / Accommodation Admin', body: 'Verifies IDs, assigns rooms and Wi-Fi batches, unlocks gatepasses, logs check-ins, exports daily room lists.' },
  { name: 'DSW Admin (Read-Only)', body: 'End-to-end Outhouse booking visibility with export capability.' },
  { name: 'Club Portal (Read-Only)', body: 'Live registration counts and CSV for their own events only.' },
];

const FAMILIES = [
  { name: 'Technical', body: 'Hackathons, robotics and coding duels in the Lecture Hall Complex atriums.', tone: 'text-turquoise' },
  { name: 'Cultural', body: 'Dance, drama, music and the Mr. & Ms. Oneiros crown under the golden dome.', tone: 'text-rani' },
  { name: 'Other', body: 'Sports on the big ground, talks, informal fun and bazaar crawls.', tone: 'text-saffron' },
];

export default function HomePage() {
  return (
    <div className="relative">
      <Arrival />

      <VelocityMarquee items={['Pronites', 'Hackathon', 'Mr. & Ms. Oneiros', 'DJ Battle', 'Food Bazaar', 'Comedy Night', 'Dance Battles', 'Robowars', 'Star Nights']} />
      <VelocityMarquee tone="turquoise" items={['Bas 3 din · pure chaos', 'Thar-core', 'Dhol > deadlines', 'No sleep club', 'Padharo mhare des', '156 acres of noise']} />

      <section className="bandhej border-b border-sand/15 bg-night-soft/60 py-10 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl space-y-8 px-5 sm:px-6">
          <Reveal><StatsStrip /></Reveal>
          <Reveal from="scale"><StickerWall /></Reveal>
        </div>
      </section>

      <section id="dunes" data-chapter="1" className="chapter relative px-5 py-24 sm:px-6 lg:px-16">
        <div className="mx-auto max-w-6xl">
          <Reveal from="left">
            <p className="eyebrow-stamp text-marigold">Chapter I · The Dunes of Competition</p>
            <h2 className="mt-3 font-display text-5xl leading-none text-desert-sand sm:text-7xl"><KineticText text="Events" /></h2>
            <p className="mt-5 max-w-2xl leading-relaxed text-cream/75">
              Fifty-plus battles across three families. Free for In-House, priced for Outhouse, all with rulebooks, rosters and locked-after-payment teams.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {FAMILIES.map((cat, i) => (
              <Reveal key={cat.name} from="up" className={`reveal-delay-${i}`}>
                <TiltCard className="glass-panel mirror-work h-full rounded-2xl p-6">
                  <span className={`font-accent text-[10px] font-bold uppercase tracking-[0.26em] ${cat.tone}`}>0{i + 1}</span>
                  <h3 className="mt-3 font-display text-2xl text-desert-sand">{cat.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream/70">{cat.body}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10"><LivePulse /></Reveal>

          <div className="mt-8 flex flex-wrap gap-4">
            <Magnetic>
              <Link href="/events" className="block rounded-full bg-marigold px-7 py-3.5 font-accent text-xs font-bold uppercase tracking-[0.2em] text-indigo hover:bg-saffron">Browse all events</Link>
            </Magnetic>
            <Magnetic strength={6}>
              <Link href="/dashboard" className="block rounded-full border border-turquoise/60 px-7 py-3.5 font-accent text-xs font-bold uppercase tracking-[0.2em] text-turquoise hover:bg-turquoise/10">My Caravan</Link>
            </Magnetic>
          </div>
        </div>
      </section>

      <section id="twin" data-chapter="2" className="chapter relative px-5 py-24 sm:px-6 lg:px-16">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <Reveal from="left">
            <p className="eyebrow-stamp text-turquoise">Chapter II · Navigate the Campus</p>
            <h2 className="mt-3 font-display text-5xl leading-none text-desert-sand sm:text-7xl"><KineticText text="The Twin" /></h2>
            <p className="mt-5 leading-relaxed text-cream/75">
              A live 3D sandstone twin of MUJ and the GHS area. Four palettes, fourteen scene controls, bloom, reflections, exportable frames —
              and your personal Wi-Fi card once the Hostel desk assigns it.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {['Venues & Stages', 'Facilities & GHS', 'Barricades & Gates', 'Neon Thar', 'PNG export'].map((l) => (
                <span key={l} className="rounded-full border border-sand/30 bg-cream/5 px-4 py-1.5 font-accent text-[11px] font-semibold uppercase tracking-[0.16em] text-sand">{l}</span>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Magnetic>
                <Link href="/map" className="block rounded-full bg-turquoise px-8 py-4 font-accent text-sm font-bold uppercase tracking-[0.2em] text-indigo hover:bg-saffron">Enter the 3D Map</Link>
              </Magnetic>
              <a href={REAL_TOUR_URL} target="_blank" rel="noreferrer" className="link-underline font-accent text-xs font-semibold uppercase tracking-[0.2em] text-turquoise hover:text-saffron">Official 360° tour ↗</a>
            </div>
          </Reveal>

          <Reveal from="right">
            <TiltCard className="glass-panel overflow-hidden rounded-3xl p-6">
              <div className="grid grid-cols-3 gap-3">
                {['Golden Dome', 'Library', 'LHC Atriums', 'GHS Girls', 'GHS Boys', 'Main Stage', 'Food Bazaar', 'Sports Ground', 'Visitor Gates'].map((n, i) => (
                  <div key={n} className="rounded-xl border border-sand/20 bg-indigo/60 p-3 text-center">
                    <span className="block font-display text-2xl text-saffron">{String(i + 1).padStart(2, '0')}</span>
                    <span className="mt-1 block font-accent text-[9px] uppercase leading-tight tracking-[0.16em] text-cream/65">{n}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-center font-accent text-[10px] uppercase tracking-[0.24em] text-cream/45">Pins you can click, orbit and export</p>
            </TiltCard>
          </Reveal>
        </div>
      </section>

      <section id="stars" data-chapter="3" className="chapter relative px-5 py-24 sm:px-6 lg:px-16">
        <div className="mx-auto max-w-6xl">
          <Reveal from="left">
            <p className="eyebrow-stamp text-pinkcity">Chapter III · Star Nights</p>
            <h2 className="mt-3 font-display text-5xl leading-none text-desert-sand sm:text-7xl"><KineticText text="Major Events" /></h2>
          </Reveal>
          <Reveal className="mt-10"><ProniteSpotlight /></Reveal>
        </div>
      </section>

      <VelocityMarquee tone="pinkcity" items={['19 Feb · The Desert Echoes', '20 Feb · Neon Mirage', '21 Feb · Grand Finale', 'Gatepass required', 'Outhouse stay + Wi-Fi']} />

      <section id="route" data-chapter="4" className="chapter relative px-5 py-24 sm:px-6 lg:px-16">
        <div className="mx-auto max-w-6xl">
          <Reveal from="left">
            <p className="eyebrow-stamp text-saffron">Chapter IV · The Route</p>
            <h2 className="mt-3 font-display text-5xl leading-none text-desert-sand sm:text-7xl"><KineticText text="Your Caravan" /></h2>
            <p className="mt-5 max-w-2xl leading-relaxed text-cream/75">
              Three days, one caravan. Your registrations, your team roster, your stay and your gatepass all live in My Caravan —
              the route below is the shape of the fest.
            </p>
          </Reveal>
          <Reveal className="mt-10"><JourneyMap /></Reveal>
          <Reveal className="mt-8">
            <Magnetic>
              <Link href="/dashboard" className="block w-max rounded-full bg-saffron px-8 py-4 font-accent text-sm font-bold uppercase tracking-[0.2em] text-indigo hover:bg-marigold">Open My Caravan →</Link>
            </Magnetic>
          </Reveal>
        </div>
      </section>

      <section id="darbar" data-chapter="5" className="chapter relative px-5 py-24 sm:px-6 lg:px-16">
        <div className="mx-auto max-w-6xl">
          <Reveal from="left">
            <p className="eyebrow-stamp text-marigold">Chapter V · The Darbar</p>
            <h2 className="mt-3 font-display text-5xl leading-none text-desert-sand sm:text-7xl"><KineticText text="Governance" /></h2>
            <p className="mt-5 max-w-2xl leading-relaxed text-cream/75">
              Four desks run the fest. Payments verified, IDs checked, rooms and Wi-Fi assigned, gatepasses unlocked — every export one click away.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {ROLES.map((role, i) => (
              <Reveal key={role.name} from="up" className={`reveal-delay-${i % 3}`}>
                <TiltCard className="glass-panel h-full rounded-2xl p-6">
                  <h3 className="font-display text-xl text-desert-sand">{role.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream/70">{role.body}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-8">
            <Magnetic strength={6}>
              <Link href="/admin" className="block w-max rounded-full border border-marigold/60 px-7 py-3.5 font-accent text-xs font-bold uppercase tracking-[0.2em] text-marigold hover:bg-marigold/10">Admin overview</Link>
            </Magnetic>
          </Reveal>
        </div>
      </section>

      <PosterCaravan />

      <section id="finale" data-chapter="6" className="chapter relative flex min-h-[80svh] flex-col items-center justify-center px-5 py-24 text-center sm:px-6">
        <Reveal from="scale">
          <p className="eyebrow-stamp text-pinkcity">Chapter VI · The Last Night</p>
          <h2 className="mt-4 font-display text-6xl uppercase leading-none text-desert-sand poster-shadow sm:text-8xl">
            <KineticText text="Light the sky" />
          </h2>
          <p className="mx-auto mt-6 max-w-xl leading-relaxed text-cream/75">
            The Grand Finale closes the desert. Register, book your stay, collect your gatepass — then come watch the sky burn.
          </p>
        </Reveal>
        <Reveal from="scale" className="mt-9">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <IgniteButton />
            <Magnetic>
              <Link href="/events" className="block rounded-full bg-marigold px-8 py-4 font-accent text-sm font-bold uppercase tracking-[0.2em] text-indigo hover:bg-saffron">Register now</Link>
            </Magnetic>
            <Magnetic strength={6}>
              <Link href="/accommodation" className="block rounded-full border border-turquoise/60 px-8 py-4 font-accent text-sm font-bold uppercase tracking-[0.2em] text-turquoise hover:bg-turquoise/10">Book a stay</Link>
            </Magnetic>
          </div>
        </Reveal>
      </section>

      <div className="relative"><CrowdSilhouette /></div>

      <footer className="relative border-t border-white/10 bg-ink px-5 py-12 sm:px-6 lg:px-16">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-3 text-paper">
            <CamelIcon className="h-8 w-11" />
            <div>
              <p className="font-display text-lg">Oneiros 2027</p>
              <p className="font-accent text-[11px] font-black uppercase tracking-[0.28em] text-riso-orange">Manipal University, Jaipur</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-5 font-accent text-xs font-black uppercase tracking-[0.2em] text-paper/70">
            <Link href="/events" className="ink-underline hover:text-riso-magenta">Events</Link>
            <Link href="/accommodation" className="ink-underline hover:text-riso-magenta">Stay</Link>
            <Link href="/map" className="ink-underline hover:text-riso-magenta">Map</Link>
            <Link href="/dashboard" className="ink-underline hover:text-riso-magenta">My Caravan</Link>
            <Link href="/admin" className="ink-underline hover:text-riso-magenta">Admin</Link>
          </div>
        </div>
        <div className="mt-8 overflow-hidden rounded-md bg-acid py-1.5" aria-hidden="true">
          <div className="flex w-max animate-marquee gap-6 font-accent text-[10px] font-black uppercase tracking-[0.26em] text-ink">
            {Array.from({ length: 2 }).map((_, k) => (
              <span key={k} className="flex gap-6">
                {['MANIPAL UNIVERSITY JAIPUR', 'ONEIROS', 'CAMPUS', '19–21 FEBRUARY 2027', 'BE THERE'].map((t) => <span key={t}>{t} ✦</span>)}
              </span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}