import { difficultyProfiles, type Difficulty } from './difficulty';
import { parseFieldSnapshot, type FieldSnapshot } from './fieldSnapshot';
import { encounters } from '../data/encounters';
import { roleTeams, type PartnerId } from './characterResolver';
import { isBattleParty, selectBattleParty } from './battleParty';
import type { CompanionRoleId } from '../data/companionTeams';

export type BattleContext = {
  schemaVersion: 2;
  arenaId: 'sample-arena';
  encounterId: string;
  enemyIds: string[];
  difficulty: Difficulty;
  playerPartnerId: PartnerId;
  companionRoleIds: CompanionRoleId[];
  field: FieldSnapshot;
};

export function createBattleContext(encounterId: string, difficulty: Difficulty, field: FieldSnapshot,
  partnerId: PartnerId = 'agumon', joinedRoleIds: ReadonlySet<string> = new Set()): BattleContext {
  if (!encounterId.trim()) throw new Error('Encounter ID is required');
  const encounter = encounters[encounterId as keyof typeof encounters];
  if (!encounter) throw new Error(`Unknown encounter ID: ${encounterId}`);
  return { schemaVersion: 2, arenaId: 'sample-arena', encounterId,
    enemyIds: [encounter.enemyId], difficulty, playerPartnerId: partnerId,
    companionRoleIds: selectBattleParty(partnerId, joinedRoleIds), field };
}

export function parseBattleContext(value: unknown): BattleContext | null {
  if (typeof value !== 'object' || value === null) return null;
  const context = value as Omit<Partial<BattleContext>, 'schemaVersion' | 'playerPartnerId' | 'companionRoleIds'>
    & { schemaVersion?: number; playerPartnerId?: string; companionRoleIds?: unknown };
  const field = parseFieldSnapshot(context.field);
  if ((context.schemaVersion !== 1 && context.schemaVersion !== 2) || context.arenaId !== 'sample-arena'
    || typeof context.encounterId !== 'string' || !context.encounterId.trim()
    || !Array.isArray(context.enemyIds) || !context.enemyIds.every((id) => typeof id === 'string' && id.length > 0)
    || !context.enemyIds.length || !context.difficulty || !Object.hasOwn(difficultyProfiles, context.difficulty)
    || !field) return null;
  const partnerId = context.schemaVersion === 1 ? 'agumon' : context.playerPartnerId;
  if (!roleTeams.some((team) => team.partnerId === partnerId)) return null;
  const validPartnerId = partnerId as PartnerId;
  const companions = context.schemaVersion === 1 ? [] : context.companionRoleIds;
  if (!isBattleParty(validPartnerId, companions)) return null;
  return { schemaVersion: 2, arenaId: 'sample-arena', encounterId: context.encounterId,
    enemyIds: [...context.enemyIds], difficulty: context.difficulty,
    playerPartnerId: validPartnerId, companionRoleIds: [...companions], field };
}
