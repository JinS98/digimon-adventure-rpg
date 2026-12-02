export const items = {
  'field-signal': { id: 'field-signal', label: '디지털 신호 조각', mapId: 'sample-field', x: 275, y: 180 },
} as const;
export type ItemId = keyof typeof items;
