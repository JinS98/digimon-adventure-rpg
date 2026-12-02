export const inventoryItems = {
  'field-signal': { id: 'field-signal', label: '디지털 신호 조각', kind: 'key', maxStack: 1 },
  'recovery-byte': { id: 'recovery-byte', label: '회복 바이트', kind: 'consumable', maxStack: 5 },
} as const;

export type InventoryItemId = keyof typeof inventoryItems;
