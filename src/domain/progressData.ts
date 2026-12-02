import { roleTeams, type PartnerId } from './characterResolver';
import { levelForExperience } from './experience';
import { evaluateEvolution } from './evolutionCondition';
import { evolutions } from '../data/evolutions';

export type ProgressData = {
  schemaVersion: 2;
  experience: number;
  energy: number;
  claimedBattleIds: string[];
  flags: string[];
  player: { partnerId: PartnerId; unlockedForms: string[]; currentForm: string };
  companions: Record<string, string[]>;
};

export function defaultProgress(partnerId: PartnerId = 'agumon'): ProgressData {
  return { schemaVersion: 2, experience: 0, energy: 100, claimedBattleIds: [], flags: [],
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
  if ((input.schemaVersion !== 1 && input.schemaVersion !== 2) || !Number.isSafeInteger(input.experience)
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
  if (input.schemaVersion === 2 && (!Number.isSafeInteger(input.energy)
    || (input.energy as number) < 0 || (input.energy as number) > 100)) return null;
  return { schemaVersion: 2, experience: input.experience as number,
    energy: input.schemaVersion === 1 ? 100 : input.energy as number,
    claimedBattleIds: [...input.claimedBattleIds], flags: [...input.flags],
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
