import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CaravanSection } from '@/components/caravan-section';
import { MapExperience } from '@/components/map-experience';

export const metadata: Metadata = {
  title: 'Campus & GHS Map | Oneiros 2027',
  description: 'Live 3D Desert Festival twin of the MUJ campus and GHS area with filterable layers, scene controls and audience-tailored highlights.',
};

export default function MapPage() {
  return (
    <CaravanSection id="map" eyebrow="Public Access · Live 3D" title="Campus & GHS Map" tone="turquoise">
      <Suspense fallback={<div className="h-[58vh] min-h-[420px] animate-pulse rounded-3xl bg-night-soft" />}>
        <MapExperience />
      </Suspense>
    </CaravanSection>
  );
}