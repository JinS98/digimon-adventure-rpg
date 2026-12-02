import { items, type ItemId } from '../data/items';
import type { ProgressData } from './progressData';

export function collectItem(progress: ProgressData, itemId: ItemId): ProgressData {
  if (!Object.hasOwn(items, itemId)) throw new Error('Unknown item ID');
  if ((progress.inventory[itemId] ?? 0) >= 1) return progress;
  return { ...progress, inventory: { ...progress.inventory, [itemId]: 1 } };
}
