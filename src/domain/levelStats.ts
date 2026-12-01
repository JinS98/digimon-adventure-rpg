import { MAX_LEVEL } from './experience';

export type LevelStats = { maxHp: number; attack: number; defense: number };

export function statsForLevel(level: number): LevelStats {
  if (!Number.isInteger(level) || level < 1 || level > MAX_LEVEL) throw new Error('Invalid level');
  return { maxHp: 100 + 8 * (level - 1), attack: 10 + 2 * (level - 1), defense: 2 + (level - 1) };
}
