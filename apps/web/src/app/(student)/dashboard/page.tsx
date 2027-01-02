import type { Metadata } from 'next';
import { CaravanSection } from '@/components/caravan-section';
import { RegistrationLifecycleDashboard } from '@/components/dashboard/registration-lifecycle-dashboard';
import { StayPanel } from '@/components/stay-panel';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'My Caravan | Oneiros 2027',
  description:
    'Your Oneiros 2027 registrations, payment status, team invitations, GHS stay, gatepass and Wi-Fi login.',
};

export default function DashboardPage() {
  return (
    <CaravanSection id="dashboard" eyebrow="Registrations, stay and gatepass" title="My Caravan" tone="saffron">
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <RegistrationLifecycleDashboard />
        <StayPanel />
      </div>
    </CaravanSection>
  );
}
