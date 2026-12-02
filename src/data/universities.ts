import type { UniversityGroup, UniversityInfo } from '../types';

export const YEAR_LEVEL_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '5th Year',
  'Fresh Graduate',
  'Graduate Student',
] as const;

export const UNIVERSITY_CATALOG: UniversityInfo[] = [
  // Metro Manila Universities
  {
    id: 'up-diliman',
    name: 'University of the Philippines Diliman',
    shortName: 'UP Diliman',
    group: 'Metro Manila',
    city: 'Quezon City',
    accentHex: '#7B1113',
  },
  {
    id: 'admu',
    name: 'Ateneo de Manila University',
    shortName: 'Ateneo',
    group: 'Metro Manila',
    city: 'Quezon City',
    accentHex: '#1D4ED8',
  },
  {
    id: 'dlsu',
    name: 'De La Salle University',
    shortName: 'DLSU',
    group: 'Metro Manila',
    city: 'Manila',
    accentHex: '#047857',
  },
  {
    id: 'ust',
    name: 'University of Santo Tomas',
    shortName: 'UST',
    group: 'Metro Manila',
    city: 'Manila',
    accentHex: '#CA8A04',
  },
  {
    id: 'feu',
    name: 'Far Eastern University',
    shortName: 'FEU',
    group: 'Metro Manila',
    city: 'Manila',
    accentHex: '#15803D',
  },
  {
    id: 'ue',
    name: 'University of the East',
    shortName: 'UE',
    group: 'Metro Manila',
    city: 'Manila',
    accentHex: '#B91C1C',
  },
  {
    id: 'nu',
    name: 'National University',
    shortName: 'NU',
    group: 'Metro Manila',
    city: 'Manila',
    accentHex: '#1E40AF',
  },
  {
    id: 'adu',
    name: 'Adamson University',
    shortName: 'Adamson',
    group: 'Metro Manila',
    city: 'Manila',
    accentHex: '#0284C7',
  },

  // Manila & Intramuros Colleges & Universities
  {
    id: 'san-beda',
    name: 'San Beda University',
    shortName: 'San Beda',
    group: 'Manila & Intramuros',
    city: 'Manila',
    accentHex: '#991B1B',
  },
  {
    id: 'ceu',
    name: 'Centro Escolar University',
    shortName: 'CEU',
    group: 'Manila & Intramuros',
    city: 'Manila',
    accentHex: '#BE185D',
  },
  {
    id: 'feu-tech',
    name: 'FEU Institute of Technology',
    shortName: 'FEU Tech',
    group: 'Manila & Intramuros',
    city: 'Manila',
    accentHex: '#166534',
  },
  {
    id: 'tip-manila',
    name: 'Technological Institute of the Philippines',
    shortName: 'TIP Manila',
    group: 'Manila & Intramuros',
    city: 'Manila',
    accentHex: '#D97706',
  },
  {
    id: 'are',
    name: 'Arellano University',
    shortName: 'Arellano',
    group: 'Manila & Intramuros',
    city: 'Manila',
    accentHex: '#2563EB',
  },
  {
    id: 'san-sebastian',
    name: 'San Sebastian College – Recoletos',
    shortName: 'SSC-R',
    group: 'Manila & Intramuros',
    city: 'Manila',
    accentHex: '#B45309',
  },

  // Other Philippine Universities & Colleges
  {
    id: 'mapua',
    name: 'Mapúa University',
    shortName: 'Mapúa',
    group: 'Nationwide',
    city: 'Manila / Makati',
    accentHex: '#DC2626',
  },
  {
    id: 'pup',
    name: 'Polytechnic University of the Philippines',
    shortName: 'PUP',
    group: 'Nationwide',
    city: 'Manila',
    accentHex: '#881337',
  },
  {
    id: 'tup',
    name: 'Technological University of the Philippines',
    shortName: 'TUP',
    group: 'Nationwide',
    city: 'Manila',
    accentHex: '#9F1239',
  },
  {
    id: 'plm',
    name: 'Pamantasan ng Lungsod ng Maynila',
    shortName: 'PLM',
    group: 'Nationwide',
    city: 'Manila',
    accentHex: '#1D4ED8',
  },
  {
    id: 'benilde',
    name: 'De La Salle–College of Saint Benilde',
    shortName: 'CSB',
    group: 'Nationwide',
    city: 'Manila',
    accentHex: '#059669',
  },
  {
    id: 'usc',
    name: 'University of San Carlos',
    shortName: 'USC',
    group: 'Nationwide',
    city: 'Cebu City',
    accentHex: '#15803D',
  },
];

export const UNIVERSITY_GROUPS: {
  group: UniversityGroup;
  title: string;
  description: string;
  ctaLabel: string;
}[] = [
  {
    group: 'Metro Manila',
    title: 'Metro Manila Universities',
    description:
      'Student builders, designers, researchers, and org leaders across campuses in Metro Manila.',
    ctaLabel: 'Explore Metro Manila campuses',
  },
  {
    group: 'Manila & Intramuros',
    title: 'Manila Colleges & Universities',
    description:
      "Engineering, IT, business, and creative student communities across Manila's university districts.",
    ctaLabel: 'Explore Manila campuses',
  },
  {
    group: 'Nationwide',
    title: 'Philippine Colleges & Universities',
    description:
      'Growing student communities across Metro Manila, Luzon, Visayas, and Mindanao.',
    ctaLabel: 'Explore all PH campuses',
  },
];

export function inferUniversityGroup(universityName: string): UniversityGroup | '' {
  const match = UNIVERSITY_CATALOG.find(
    (u) =>
      u.name.toLowerCase() === universityName.trim().toLowerCase() ||
      u.shortName.toLowerCase() === universityName.trim().toLowerCase()
  );
  if (match) return match.group;
  return universityName.trim() ? 'Nationwide' : '';
}

export function getUniversityAccent(universityName?: string): string {
  if (!universityName) return '#3B82F6';
  const match = UNIVERSITY_CATALOG.find(
    (u) =>
      u.name.toLowerCase() === universityName.trim().toLowerCase() ||
      u.shortName.toLowerCase() === universityName.trim().toLowerCase()
  );
  return match?.accentHex ?? '#3B82F6';
}
