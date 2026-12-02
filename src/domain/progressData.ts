import { roleTeams, type PartnerId } from './characterResolver';
import { levelForExperience } from './experience';
import { evaluateEvolution } from './evolutionCondition';
import { evolutions } from '../data/evolutions';
import { isQuestState, type QuestState } from './questState';
import { isValidInventory } from './inventoryData';
import { checkpoints, type CheckpointId } from '../data/checkpoints';
import { companionTeams, type CompanionRoleId } from '../data/companionTeams';
import { isCodexId, type CodexId } from '../data/codexEntries';
import { migrateCodexDiscoveries } from './codexData';

export type ProgressData = {
  schemaVersion: 8;
  experience: number;
  energy: number;
  claimedBattleIds: string[];
  flags: string[];
  joinedRoleIds: CompanionRoleId[];
  affinity: Partial<Record<CompanionRoleId, number>>;
  questStates: Record<string, QuestState>;
  inventory: Record<string, number>;
  discoveredDigimonIds: CodexId[];
  checkpointId: CheckpointId | null;
  player: { partnerId: PartnerId; unlockedForms: string[]; currentForm: string };
  companions: Record<string, string[]>;
};

export function defaultProgress(partnerId: PartnerId = 'agumon'): ProgressData {
  return { schemaVersion: 8, experience: 0, energy: 100, claimedBattleIds: [], flags: [], joinedRoleIds: [], affinity: {}, questStates: {}, inventory: {}, discoveredDigimonIds: [partnerId], checkpointId: null,
    player: { partnerId, unlockedForms: [partnerId], currentForm: partnerId }, companions: {} };
}

function uniqueStrings(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string' && item.trim())
    && new Set(value).size === value.length;
}

function validForms(partnerId: string, forms: string[]): boolean {
  const known = [partnerId, ...Object.values(evolutions).filter((entry) => entry.fromId === partnerId)
    .map((entry) => entry.toId)];
  return forms.every((form) => known.includes(form));
}

export function decodeProgress(value: unknown): ProgressData | null {
  if (!value || typeof value !== 'object') return null;
  const input = value as Record<string, unknown>;
  if (input.schemaVersion === 0 && Number.isSafeInteger(input.experience)
    && (input.experience as number) >= 0 && uniqueStrings(input.claimedBattleIds)) {
    const migrated = defaultProgress();
    migrated.experience = input.experience as number;
    migrated.claimedBattleIds = [...input.claimedBattleIds];
    return migrated;
  }
  if (![1, 2, 3, 4, 5, 6, 7, 8].includes(input.schemaVersion as number) || !Number.isSafeInteger(input.experience)
    || (input.experience as number) < 0 || !uniqueStrings(input.claimedBattleIds)
    || !uniqueStrings(input.flags) || !input.player || typeof input.player !== 'object'
    || !input.companions || typeof input.companions !== 'object' || Array.isArray(input.companions)) return null;
  const player = input.player as Record<string, unknown>;
  if (typeof player.partnerId !== 'string'
    || !roleTeams.some((team) => team.partnerId === player.partnerId)
    || !uniqueStrings(player.unlockedForms) || !player.unlockedForms.includes(player.partnerId)
    || !validForms(player.partnerId, player.unlockedForms)
    || typeof player.currentForm !== 'string' || !player.unlockedForms.includes(player.currentForm)) return null;
  const companions = input.companions as Record<string, unknown>;
  if (Object.entries(companions).some(([id, forms]) => id === player.partnerId
    || !roleTeams.some((team) => team.partnerId === id) || !uniqueStrings(forms)
    || !forms.includes(id) || !validForms(id, forms))) return null;
  if ((input.schemaVersion === 6 || input.schemaVersion === 7 || input.schemaVersion === 8) && (!uniqueStrings(input.joinedRoleIds)
    || input.joinedRoleIds.some((id: string) => {
      const team = companionTeams.find((entry) => entry.roleId === id);
      return !team || team.partnerId === player.partnerId || !(input.flags as string[]).includes(team.contactFlag);
    }))) return null;
  if ((input.schemaVersion === 7 || input.schemaVersion === 8) && (!input.affinity || typeof input.affinity !== 'object'
    || Array.isArray(input.affinity) || Object.entries(input.affinity).some(([id, value]) => {
      const team = companionTeams.find((entry) => entry.roleId === id);
      return !team || team.partnerId === player.partnerId
        || !(input.flags as string[]).includes(team.contactFlag)
        || !Number.isSafeInteger(value) || (value as number) < 0 || (value as number) > 100;
    }))) return null;
  if ((input.schemaVersion === 2 || input.schemaVersion === 3 || input.schemaVersion === 4 || input.schemaVersion === 5 || input.schemaVersion === 6 || input.schemaVersion === 7 || input.schemaVersion === 8) && (!Number.isSafeInteger(input.energy)
    || (input.energy as number) < 0 || (input.energy as number) > 100)) return null;
  if ((input.schemaVersion === 3 || input.schemaVersion === 4 || input.schemaVersion === 5 || input.schemaVersion === 6 || input.schemaVersion === 7 || input.schemaVersion === 8) && (!input.questStates || typeof input.questStates !== 'object'
    || Array.isArray(input.questStates)
    || Object.entries(input.questStates).some(([id, state]) => !isQuestState(id, state)))) return null;
  if ((input.schemaVersion === 4 || input.schemaVersion === 5 || input.schemaVersion === 6 || input.schemaVersion === 7 || input.schemaVersion === 8)
    && !isValidInventory(input.inventory)) return null;
  if ((input.schemaVersion === 5 || input.schemaVersion === 6 || input.schemaVersion === 7 || input.schemaVersion === 8) && input.checkpointId !== null
    && (typeof input.checkpointId !== 'string' || !Object.hasOwn(checkpoints, input.checkpointId))) return null;
  if (input.schemaVersion === 8 && (!uniqueStrings(input.discoveredDigimonIds)
    || input.discoveredDigimonIds.some((id: string) => !isCodexId(id)))) return null;
  const migratedFriendship = input.schemaVersion !== 6 && input.schemaVersion !== 7 && input.schemaVersion !== 8 && player.partnerId !== 'gabumon'
    && (input.flags as string[]).includes('friendship-met');
  const joinedRoleIds: CompanionRoleId[] = input.schemaVersion === 6 || input.schemaVersion === 7 || input.schemaVersion === 8
    ? [...input.joinedRoleIds as CompanionRoleId[]] : migratedFriendship ? ['friendship'] : [];
  const discoveredDigimonIds = input.schemaVersion === 8
    ? [...input.discoveredDigimonIds as CodexId[]]
    : migrateCodexDiscoveries({ player: player as ProgressData['player'],
      companions: companions as ProgressData['companions'], claimedBattleIds: input.claimedBattleIds as string[] });
  return { schemaVersion: 8, experience: input.experience as number,
    energy: input.schemaVersion === 1 ? 100 : input.energy as number,
    claimedBattleIds: [...input.claimedBattleIds],
    flags: migratedFriendship && !(input.flags as string[]).includes('companion-met:friendship')
      ? [...input.flags as string[], 'companion-met:friendship'] : [...input.flags],
    joinedRoleIds,
    affinity: input.schemaVersion === 7 || input.schemaVersion === 8 ? { ...input.affinity as Partial<Record<CompanionRoleId, number>> }
      : Object.fromEntries(joinedRoleIds.map((roleId) => [roleId, 10])),
    questStates: input.schemaVersion === 3 || input.schemaVersion === 4 || input.schemaVersion === 5 || input.schemaVersion === 6 || input.schemaVersion === 7 || input.schemaVersion === 8
      ? Object.fromEntries(Object.entries(input.questStates as Record<string, QuestState>)
        .map(([id, state]) => [id, { ...state }])) : {},
    inventory: input.schemaVersion === 4 || input.schemaVersion === 5 || input.schemaVersion === 6 || input.schemaVersion === 7 || input.schemaVersion === 8
      ? { ...input.inventory as Record<string, number> } : {},
    discoveredDigimonIds,
    checkpointId: input.schemaVersion === 5 || input.schemaVersion === 6 || input.schemaVersion === 7 || input.schemaVersion === 8 ? input.checkpointId as CheckpointId | null : null,
    player: { partnerId: player.partnerId as PartnerId,
      unlockedForms: [...player.unlockedForms], currentForm: player.currentForm },
    companions: Object.fromEntries(Object.entries(companions).map(([id, forms]) => [id, [...forms as string[]]])) };
}

export function unlockEligibleForm(progress: ProgressData, evolutionId: 'agumon-greymon'): ProgressData {
  const playerTeam = roleTeams.find((team) => team.partnerId === progress.player.partnerId)!;
  const result = evaluateEvolution(evolutionId,
    { partnerId: progress.player.partnerId, roleId: playerTeam.roleId, crestId: playerTeam.roleId },
    levelForExperience(progress.experience), new Set(progress.flags));
  if (!result.eligible) return progress;
  const targetId = 'greymon';
  if (result.subject === 'player') {
    if (progress.player.unlockedForms.includes(targetId)) return progress;
    return { ...progress, player: { ...progress.player,
      unlockedForms: [...progress.player.unlockedForms, targetId] } };
  }
  const current = progress.companions.agumon ?? ['agumon'];
  if (current.includes(targetId)) return progress;
  return { ...progress, companions: { ...progress.companions, agumon: [...current, targetId] } };
}
