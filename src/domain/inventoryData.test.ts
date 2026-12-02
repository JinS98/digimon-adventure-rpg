import { expect, it } from 'vitest';
import { addInventoryItem, isValidInventory, removeInventoryItem } from './inventoryData';
import { decodeProgress, defaultProgress } from './progressData';
import { createPlayerProfile, decodeSaveData, encodeSaveData } from './saveData';

it('stacks consumables within their cap and survives save loading', () => {
  const one = addInventoryItem(defaultProgress(), 'recovery-byte', 3);
  const capped = addInventoryItem(one, 'recovery-byte', 9);
  expect(capped.inventory['recovery-byte']).toBe(5);
  expect(addInventoryItem(capped, 'recovery-byte')).toBe(capped);
  expect(removeInventoryItem(capped, 'recovery-byte', 2).inventory['recovery-byte']).toBe(3);
  const save = { schemaVersion: 1 as const,
    playerProfile: createPlayerProfile('12345678-1234-1234-1234-123456789abc', 'Hero', 'agumon', 'normal'),
    progress: capped };
  expect(decodeSaveData(JSON.parse(encodeSaveData(save)))).toEqual(save);
  expect(decodeProgress(capped)).toEqual(capped);
});

it('rejects unknown IDs, invalid quantities, and key item removal', () => {
  expect(isValidInventory({ 'recovery-byte': 6 })).toBe(false);
  expect(isValidInventory({ unknown: 1 })).toBe(false);
  expect(() => addInventoryItem(defaultProgress(), 'unknown' as never)).toThrow();
  expect(() => addInventoryItem(defaultProgress(), 'recovery-byte', 0)).toThrow();
  expect(() => removeInventoryItem(defaultProgress(), 'recovery-byte')).toThrow();
  expect(() => removeInventoryItem(defaultProgress(), 'field-signal')).toThrow();
  expect(decodeProgress({ ...defaultProgress(), inventory: { 'recovery-byte': 6 } })).toBeNull();
});
