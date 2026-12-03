export const worldMapRegions = {
  'summer-camp': { id: 'summer-camp', label: '여름 캠프', nextId: 'sample-field' },
  'sample-field': { id: 'sample-field', label: '시작 들판', nextId: 'sample-grove' },
  'sample-grove': { id: 'sample-grove', label: '숲', nextId: 'sample-field' },
} as const;
export type WorldMapRegionId = keyof typeof worldMapRegions;
