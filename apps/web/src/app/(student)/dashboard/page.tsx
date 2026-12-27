import type { Metadata } from 'next';
import { CaravanSection } from '@/components/caravan-section';
import { DashboardExperience } from '@/components/dashboard-experience';

export const metadata: Metadata = {
  title: 'My Caravan | Oneiros 2027',
  description: 'Your registrations, team rosters, GHS stay, gatepass and personal Wi-Fi credentials.',
};

export default function DashboardPage() {
  return (
    <CaravanSection id="dashboard" eyebrow="Login-required zone · Demo session" title="My Caravan" tone="saffron">
      <DashboardExperience />
    </CaravanSection>
  );
}