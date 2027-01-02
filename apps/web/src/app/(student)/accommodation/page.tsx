import type { Metadata } from 'next';
import { CaravanSection } from '@/components/caravan-section';
import { StayBooking } from '@/components/stay-booking';

export const metadata: Metadata = {
  title: 'Accommodation | Oneiros 2027',
  description: 'Outhouse GHS stay booking: per-day flat rate, ETA, ID upload, verification, room and Wi-Fi assignment, gatepass.',
};

export default function AccommodationPage() {
  return (
    <CaravanSection id="stay" eyebrow="Outhouse only · GHS desks" title="Book Your Stay" tone="turquoise">
      <StayBooking />
    </CaravanSection>
  );
}