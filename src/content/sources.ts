/** Mirrors docs/SOURCES.md. Content items refer to these IDs. */
export interface Source {
  id: string;
  title: string;
  url?: string;
  tier: 'rules' | 'coaching' | 'local';
}

export const SOURCES: Source[] = [
  {
    id: 'nzwp-flippa-rules',
    title: 'NZ Water Polo: Flippa Ball Rules',
    url: 'https://nzwaterpolo.org.nz/media/338/nzwp-flippa-ball-rules1.pdf',
    tier: 'rules',
  },
  {
    id: 'nzwp-flippa-manual',
    title: 'NZ Water Polo: Flippa Ball Manual',
    url: 'https://nzwaterpolo.org.nz/media/339/nwp218748-flippa-ball-manuals-july-2020.pdf',
    tier: 'coaching',
  },
  {
    id: 'wa-rules-2026',
    title: 'World Aquatics Water Polo Rules (from February 2026)',
    url: 'https://www.worldaquatics.com/water-polo/rules',
    tier: 'rules',
  },
  {
    id: 'wpa-tech-2025',
    title: 'Water Polo Australia: National Technical Rules Overview 2025/26',
    url: 'https://waterpoloaustralia.com.au/wp-content/uploads/2026/03/6odmfqngfnzns1zx.pdf',
    tier: 'rules',
  },
  {
    id: 'nz-aims-wp',
    title: 'NZ AIMS Games: Water Polo (Year 7–8)',
    url: 'https://www.nzaimsgames.co.nz/sports-hakinakina/water-polo-1',
    tier: 'local',
  },
  {
    id: 'balmoral-flippa-mini',
    title: 'Balmoral School: Flippa Ball and Mini Polo (Atlantis league, Auckland)',
    url: 'https://bullfrog-lemon-3sx2.squarespace.com/flippaball-yr46',
    tier: 'local',
  },
  {
    id: 'wiki-water-polo',
    title: 'Wikipedia: Water polo (positions)',
    url: 'https://en.wikipedia.org/wiki/Water_polo#Positions',
    tier: 'coaching',
  },
  {
    id: 'swimoutlet-positions',
    title: 'SwimOutlet: Understanding water polo positions',
    url: 'https://www.swimoutlet.com/guides/understanding-water-polo-positions',
    tier: 'coaching',
  },
  {
    id: 'nzwp-leagues',
    title: 'NZ Water Polo: Flippa Ball leagues',
    url: 'https://nzwaterpolo.org.nz/flippa-ball-leagues',
    tier: 'local',
  },
];

export function sourceById(id: string): Source | undefined {
  return SOURCES.find((s) => s.id === id);
}
