import type { Metadata } from 'next';
import { CaravanSection } from '@/components/caravan-section';
import { AdminConsole } from '@/components/admin-console';

export const metadata: Metadata = {
  title: 'Admin Portals | Oneiros 2027',
  description: 'Role-gated consoles: Super Admin, Hostel/Accommodation desk, DSW read-only, Club read-only with CSV exports.',
};

export default function AdminPage() {
  return (
    <CaravanSection id="admin" eyebrow="Role-gated · Demo console" title="The Darbar" tone="marigold">
      <AdminConsole />
    </CaravanSection>
  );
}