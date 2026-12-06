import { inventoryItems } from './inventoryItems';

export const items = {
  'field-signal': { id: 'field-signal', label: inventoryItems['field-signal'].label,
    mapId: 'sample-field', x: 345, y: 190,
    artKey: 'item-field-signal', artPath: 'assets/icons/field-signal.svg' },
  'recovery-byte': { id: 'recovery-byte', label: inventoryItems['recovery-byte'].label,
    mapId: 'sample-field', x: 430, y: 225,
    artKey: 'item-recovery-byte', artPath: 'assets/icons/recovery-byte.svg' },
} as const;
export type ItemId = keyof typeof items;
