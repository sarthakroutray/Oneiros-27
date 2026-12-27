import type { Metadata } from 'next';
import { CaravanSection } from '@/components/caravan-section';
import { EventsExplorer } from '@/components/events-explorer';

export const metadata: Metadata = {
  title: 'Events | Oneiros 2027',
  description: 'Browse Technical, Cultural and Other events with Free/Paid and Solo/Team filters, rulebooks, prizes and registration.',
};

export default function EventsPage() {
  return (
    <CaravanSection id="events" eyebrow="Stop 02 · Browse & Register" title="Events" tone="marigold">
      <EventsExplorer />
    </CaravanSection>
  );
}