import { roleTeams, type PartnerId } from './characterResolver';
import { isDifficulty, type Difficulty } from './difficulty';
import { normalizePlayerName } from './playerName';
import { decodeProgress, type ProgressData } from './progressData';

export type PlayerProfile = {
  id: string;
  name: string;
  partnerDigimonId: PartnerId;
  replacedCharacterId: typeof roleTeams[number]['characterId'];
  storyRoleId: typeof roleTeams[number]['roleId'];
  crestId: typeof roleTeams[number]['roleId'];
  difficulty: Difficulty;
};
export type SaveData = { schemaVersion: 1; playerProfile: PlayerProfile; progress: ProgressData };

export function createPlayerProfile(id: string, name: string, partnerDigimonId: PartnerId,
  difficulty: Difficulty): PlayerProfile {
  const team = roleTeams.find((entry) => entry.partnerId === partnerDigimonId);
  if (!team || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)
    || normalizePlayerName(name) !== name || !isDifficulty(difficulty)) throw new Error('Invalid player profile');
  return { id, name, partnerDigimonId, replacedCharacterId: team.characterId,
    storyRoleId: team.roleId, crestId: team.roleId, difficulty };
}

export function encodeSaveData(save: SaveData): string {
  if (save.progress.player.partnerId !== save.playerProfile.partnerDigimonId) throw new Error('Mismatched partner');
  const { partnerId: _partnerId, ...player } = save.progress.player;
  return JSON.stringify({ schemaVersion: 1, playerProfile: save.playerProfile,
    progress: { ...save.progress, player } });
}

export function decodeSaveData(value: unknown): SaveData | null {
  if (!value || typeof value !== 'object') return null;
  const input = value as Record<string, unknown>;
  if (input.schemaVersion !== 1 || !input.playerProfile || typeof input.playerProfile !== 'object'
    || !input.progress || typeof input.progress !== 'object') return null;
  const profile = input.playerProfile as Record<string, unknown>;
  let playerProfile: PlayerProfile;
  try {
    playerProfile = createPlayerProfile(profile.id as string, profile.name as string,
      profile.partnerDigimonId as PartnerId, profile.difficulty as Difficulty);
  } catch { return null; }
  if (profile.replacedCharacterId !== playerProfile.replacedCharacterId
    || profile.storyRoleId !== playerProfile.storyRoleId || profile.crestId !== playerProfile.crestId) return null;
  const serializedProgress = input.progress as Record<string, unknown>;
  if (!serializedProgress.player || typeof serializedProgress.player !== 'object'
    || 'partnerId' in serializedProgress.player) return null;
  const progress = decodeProgress({ ...serializedProgress,
    player: { ...serializedProgress.player, partnerId: playerProfile.partnerDigimonId } });
  return progress ? { schemaVersion: 1, playerProfile, progress } : null;
}
