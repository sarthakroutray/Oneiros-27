export type MapKind = 'dome' | 'block' | 'stage' | 'hostel' | 'facility' | 'gate' | 'checkin' | 'barricade';

export type MapPin = {
  id: string;
  name: string;
  kind: MapKind;
  pos: [number, number, number];
  desc: string;
};

export const MAP_PINS: MapPin[] = [
  { id: 'gate-1', name: 'University Gate No. 1', kind: 'gate', pos: [0, 0, 28], desc: 'Primary entry on the Jaipur–Ajmer highway side. Visitor ID check and wristbands.' },
  { id: 'admin', name: 'Administrative Block · Golden Dome', kind: 'dome', pos: [-8, 0, -6], desc: 'The sandstone landmark with the ribbed golden dome and Grand Staircase.' },
  { id: 'library', name: 'Central Library', kind: 'block', pos: [8, 0, -10], desc: '700-seat reading hall; quiet zone during fest hours.' },
  { id: 'ab3', name: 'Academic Block 3 · Auditorium', kind: 'block', pos: [18, 0, -2], desc: '385-seat auditorium — talks, finals and cultural showcases.' },
  { id: 'lhc', name: 'Lecture Hall Complex · 3 Atriums', kind: 'block', pos: [-18, 0, 2], desc: 'Jaipur, Jodhpur and Jaisalmer atriums — workshops and hackathon base.' },
  { id: 'vista', name: 'Central Vista & Grand Staircase', kind: 'facility', pos: [0, 0, 2], desc: 'The central spine — photo ops, flash mobs and crowd flow.' },
  { id: 'old-aud', name: 'Old Auditorium', kind: 'block', pos: [-14, 0, 10], desc: 'Indoor stage for dance and drama preliminaries.' },
  { id: 'main-stage', name: 'Pronite Ground · Main Stage', kind: 'stage', pos: [6, 0, 12], desc: 'Flagship pronites and star nights. (Confirm exact ground with fest team.)' },
  { id: 'sports', name: 'Sports Ground & Courts', kind: 'block', pos: [20, 0, 12], desc: 'Sports events, tug-of-war and informal fun zone.' },
  { id: 'food', name: 'Food Bazaar & Chai Point', kind: 'facility', pos: [2, 0, 18], desc: 'Stalls, thali corner and midnight chai.' },
  { id: 'medical', name: 'Medical & Help Desk (24×7)', kind: 'facility', pos: [14, 0, 20], desc: 'First aid, ambulance standby, lost & found.' },
  { id: 'ghs-g', name: 'GHS Girls Blocks · G1–G7', kind: 'hostel', pos: [-22, 0, 18], desc: 'Good Host Spaces girls blocks — Outhouse stay allocation zone.' },
  { id: 'ghs-b', name: 'GHS Boys Blocks · B1–B10', kind: 'hostel', pos: [24, 0, 22], desc: 'Good Host Spaces boys blocks — Outhouse stay allocation zone.' },
  { id: 'checkin', name: 'Outhouse Check-in · GHS Desk', kind: 'checkin', pos: [10, 0, 24], desc: 'Room allocation, gatepass stamping, Wi-Fi credential handover.' },
  { id: 'gate-2', name: 'Visitor Gate 2 · GHS Side', kind: 'gate', pos: [26, 0, 6], desc: 'Secondary visitor entry closest to the GHS area.' },
  { id: 'barricade', name: 'Barricade · Central Vista Road', kind: 'barricade', pos: [0, 0, 8], desc: 'Vehicle-free stretch between stage and vista during fest hours.' },
];

export const LAYER_OF: Record<MapKind, 'venues' | 'facilities' | 'gates'> = {
  dome: 'venues',
  block: 'venues',
  stage: 'venues',
  hostel: 'facilities',
  facility: 'facilities',
  gate: 'gates',
  checkin: 'gates',
  barricade: 'gates',
};

export const KIND_LABEL: Record<MapKind, string> = {
  dome: 'Landmark',
  block: 'Academic / Venue',
  stage: 'Stage',
  hostel: 'GHS Stay',
  facility: 'Facility',
  gate: 'Entry Gate',
  checkin: 'Check-in',
  barricade: 'Barricade',
};