import { expect, it } from 'vitest';
import { roleTeams, resolveActiveTeams } from './characterResolver';
import { createPlayerProfile, decodeSaveData, encodeSaveData } from './saveData';
import { defaultProgress } from './progressData';
import { discoverDigimon } from './codexData';
import { executeStoryEvent } from './storyEvent';
import { storyEvents } from '../data/storyEvents';

it('restores profile, branch flags, discoveries, inventory, and NPC exclusion on all eight routes', () => {
  const allRoles = new Set(roleTeams.map((team) => team.roleId));
  for (const [index, team] of roleTeams.entries()) {
    const id = `12345678-1234-1234-1234-${String(index + 1).padStart(12, '0')}`;
    const playerProfile = createPlayerProfile(id, `모험가 ${String.fromCharCode(65 + index)}`,
      team.partnerId, 'hard');
    let progress = defaultProgress(team.partnerId);
    progress = discoverDigimon(progress, 'roamer');
    progress = { ...progress, experience: 25, energy: 70, flags: ['roamer-defeated', 'first-contact-complete'],
      claimedBattleIds: ['roamer-001'], inventory: { 'field-signal': 1, 'recovery-byte': 2 },
      checkpointId: 'grove-entry' };
    const raw = JSON.parse(encodeSaveData({ schemaVersion: 1, playerProfile, progress }));
    expect(raw.progress.player.partnerId).toBeUndefined();
    const loaded = decodeSaveData(raw);
    expect(loaded).toEqual({ schemaVersion: 1, playerProfile, progress });
    expect(loaded?.playerProfile).toMatchObject({ partnerDigimonId: team.partnerId,
      replacedCharacterId: team.characterId, storyRoleId: team.roleId, crestId: team.roleId });
    expect(loaded?.progress.flags).toEqual(progress.flags);
    expect(loaded?.progress.discoveredDigimonIds).toEqual(progress.discoveredDigimonIds);
    expect(resolveActiveTeams(loaded!.playerProfile.partnerDigimonId, allRoles).npcTeams
      .some((npc) => npc.roleId === team.roleId)).toBe(false);
    const branch = executeStoryEvent(storyEvents['friendship-contact'], {
      partnerId: loaded!.playerProfile.partnerDigimonId, flags: new Set(loaded!.progress.flags),
      joinedRoleIds: allRoles,
    });
    expect(branch.commands.find((command) => command.kind === 'start-dialogue'))
      .toMatchObject({ actor: team.roleId === 'friendship' ? 'player' : 'npc' });
  }
});

it('rejects profile and progress tampering during load', () => {
  const profile = createPlayerProfile('12345678-1234-1234-1234-123456789abc', '모험가', 'agumon', 'normal');
  const raw = JSON.parse(encodeSaveData({ schemaVersion: 1, playerProfile: profile,
    progress: defaultProgress() }));
  expect(decodeSaveData({ ...raw, playerProfile: { ...profile, storyRoleId: 'friendship' } })).toBeNull();
  expect(decodeSaveData({ ...raw, progress: { ...raw.progress, player: {
    ...raw.progress.player, partnerId: 'gabumon' } } })).toBeNull();
  expect(decodeSaveData({ ...raw, progress: { ...raw.progress,
    discoveredDigimonIds: ['unknown'] } })).toBeNull();
});
