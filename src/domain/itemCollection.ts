import { items, type ItemId } from '../data/items';
import type { ProgressData } from './progressData';
import { addInventoryItem } from './inventoryData';

export function collectItem(progress: ProgressData, itemId: ItemId): ProgressData {
  if (!Object.hasOwn(items, itemId)) throw new Error('Unknown item ID');
  return addInventoryItem(progress, itemId);
}
