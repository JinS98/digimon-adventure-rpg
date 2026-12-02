import { roleTeams, type PartnerId } from './characterResolver';
import type { Difficulty } from './difficulty';
import { decodeProgress } from './progressData';
import { createPlayerProfile, type SaveData } from './saveData';

export function migrateLegacyProgress(value: unknown, difficulty: Difficulty, id: string): SaveData | null {
  if (!value || typeof value !== 'object') return null;
  const input = value as Record<string, unknown>;
  if (!Number.isSafeInteger(input.schemaVersion) || (input.schemaVersion as number) < 1
    || (input.schemaVersion as number) > 7 || !input.player || typeof input.player !== 'object') return null;
  const partnerId = (input.player as Record<string, unknown>).partnerId;
  if (typeof partnerId !== 'string' || !roleTeams.some((team) => team.partnerId === partnerId)) return null;
  const progress = decodeProgress(value);
  if (!progress) return null;
  try { return { schemaVersion: 1,
    playerProfile: createPlayerProfile(id, '모험가', partnerId as PartnerId, difficulty), progress }; }
  catch { return null; }
}
