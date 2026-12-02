import { inventoryItems } from './inventoryItems';

export const items = {
  'field-signal': { id: 'field-signal', label: inventoryItems['field-signal'].label,
    mapId: 'sample-field', x: 275, y: 180 },
  'recovery-byte': { id: 'recovery-byte', label: inventoryItems['recovery-byte'].label,
    mapId: 'sample-field', x: 240, y: 180 },
} as const;
export type ItemId = keyof typeof items;
