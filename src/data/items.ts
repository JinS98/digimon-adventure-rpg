import { inventoryItems } from './inventoryItems';

export const items = {
  'field-signal': { id: 'field-signal', label: inventoryItems['field-signal'].label,
    mapId: 'sample-field', x: 345, y: 190 },
  'recovery-byte': { id: 'recovery-byte', label: inventoryItems['recovery-byte'].label,
    mapId: 'sample-field', x: 430, y: 225 },
} as const;
export type ItemId = keyof typeof items;
