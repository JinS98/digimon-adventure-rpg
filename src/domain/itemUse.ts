import { inventoryItems, type InventoryItemId } from '../data/inventoryItems';
import { removeInventoryItem } from './inventoryData';
import type { ProgressData } from './progressData';

export type ItemUseResult = { ok: true; progress: ProgressData; restoredEnergy: number }
  | { ok: false; reason: 'unknown-item' | 'not-consumable' | 'out-of-stock' | 'energy-full' };

export function useItem(progress: ProgressData, itemId: InventoryItemId): ItemUseResult {
  if (!Object.hasOwn(inventoryItems, itemId)) return { ok: false, reason: 'unknown-item' };
  if (inventoryItems[itemId].kind !== 'consumable') return { ok: false, reason: 'not-consumable' };
  if ((progress.inventory[itemId] ?? 0) < 1) return { ok: false, reason: 'out-of-stock' };
  if (progress.energy >= 100) return { ok: false, reason: 'energy-full' };
  const restoredEnergy = Math.min(30, 100 - progress.energy);
  const consumed = removeInventoryItem(progress, itemId);
  return { ok: true, progress: { ...consumed, energy: progress.energy + restoredEnergy }, restoredEnergy };
}
