import { difficultyProfiles, type Difficulty } from './difficulty';
import { parseFieldSnapshot, type FieldSnapshot } from './fieldSnapshot';
import { encounters } from '../data/encounters';

export type BattleContext = {
  schemaVersion: 1;
  arenaId: 'sample-arena';
  encounterId: string;
  enemyIds: string[];
  difficulty: Difficulty;
  field: FieldSnapshot;
};

export function createBattleContext(encounterId: string, difficulty: Difficulty, field: FieldSnapshot): BattleContext {
  if (!encounterId.trim()) throw new Error('Encounter ID is required');
  const encounter = encounters[encounterId as keyof typeof encounters];
  if (!encounter) throw new Error(`Unknown encounter ID: ${encounterId}`);
  return { schemaVersion: 1, arenaId: 'sample-arena', encounterId,
    enemyIds: [encounter.enemyId], difficulty, field };
}

export function parseBattleContext(value: unknown): BattleContext | null {
  if (typeof value !== 'object' || value === null) return null;
  const context = value as Partial<BattleContext>;
  const field = parseFieldSnapshot(context.field);
  if (context.schemaVersion !== 1 || context.arenaId !== 'sample-arena'
    || typeof context.encounterId !== 'string' || !context.encounterId.trim()
    || !Array.isArray(context.enemyIds) || !context.enemyIds.every((id) => typeof id === 'string' && id.length > 0)
    || !context.enemyIds.length || !context.difficulty || !Object.hasOwn(difficultyProfiles, context.difficulty)
    || !field) return null;
  return { schemaVersion: 1, arenaId: 'sample-arena', encounterId: context.encounterId,
    enemyIds: [...context.enemyIds], difficulty: context.difficulty, field };
}
