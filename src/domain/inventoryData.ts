import { inventoryItems, type InventoryItemId } from '../data/inventoryItems';
import type { ProgressData } from './progressData';

export function isValidInventory(value: unknown): value is Record<string, number> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.entries(value).every(([id, count]) => Object.hasOwn(inventoryItems, id)
      && Number.isSafeInteger(count) && (count as number) >= 0
      && (count as number) <= inventoryItems[id as InventoryItemId].maxStack);
}

export function addInventoryItem(progress: ProgressData, itemId: InventoryItemId, quantity = 1): ProgressData {
  if (!Object.hasOwn(inventoryItems, itemId) || !Number.isSafeInteger(quantity) || quantity <= 0) {
    throw new Error('Invalid inventory addition');
  }
  const current = progress.inventory[itemId] ?? 0;
  const next = Math.min(inventoryItems[itemId].maxStack, current + quantity);
  return next === current ? progress : { ...progress, inventory: { ...progress.inventory, [itemId]: next } };
}

export function removeInventoryItem(progress: ProgressData, itemId: InventoryItemId, quantity = 1): ProgressData {
  if (!Object.hasOwn(inventoryItems, itemId) || !Number.isSafeInteger(quantity) || quantity <= 0
    || inventoryItems[itemId].kind !== 'consumable') throw new Error('Invalid inventory removal');
  const current = progress.inventory[itemId] ?? 0;
  if (current < quantity) throw new Error('Insufficient item quantity');
  const inventory = { ...progress.inventory };
  if (current === quantity) delete inventory[itemId];
  else inventory[itemId] = current - quantity;
  return { ...progress, inventory };
}
