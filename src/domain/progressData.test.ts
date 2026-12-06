import { expect, it } from 'vitest';
import { decodeProgress, defaultProgress, unlockEligibleForm } from './progressData';

it('migrates v0 and keeps player and companion unlocks separate', () => {
  expect(decodeProgress({ schemaVersion: 0, experience: 25, claimedBattleIds: ['roamer-001'] }))
    .toMatchObject({ schemaVersion: 8, experience: 25, energy: 100, joinedRoleIds: [], affinity: {}, questStates: {}, inventory: {}, checkpointId: null, player: { partnerId: 'agumon' } });
  const player = defaultProgress();
  player.experience = 25;
  player.flags = ['roamer-defeated'];
  expect(unlockEligibleForm(player, 'agumon-greymon')).toBe(player);
  player.flags.push('courage-crisis-resolved');
  const unlocked = unlockEligibleForm(player, 'agumon-greymon');
  expect(unlocked.player.unlockedForms).toEqual(['agumon', 'greymon']);
  expect(unlockEligibleForm(unlocked, 'agumon-greymon')).toBe(unlocked);
  const npc = defaultProgress('gabumon');
  npc.experience = 25;
  npc.flags = ['roamer-defeated', 'courage-crisis-resolved'];
  expect(unlockEligibleForm(npc, 'agumon-greymon').companions.agumon).toEqual(['agumon', 'greymon']);
  expect(decodeProgress({ ...unlocked, companions: { agumon: ['agumon'] } })).toBeNull();
  expect(decodeProgress({ ...unlocked, player: { ...unlocked.player, unlockedForms: ['agumon', 'unknown'] } })).toBeNull();
  expect(decodeProgress({ ...unlocked, schemaVersion: 99 })).toBeNull();
  expect(decodeProgress({ ...unlocked, schemaVersion: 1, energy: undefined })).toMatchObject({ energy: 100 });
  expect(decodeProgress({ ...unlocked, energy: -1 })).toBeNull();
  expect(decodeProgress({ ...unlocked, energy: 101 })).toBeNull();
  expect(decodeProgress({ ...unlocked, schemaVersion: 2, questStates: undefined })).toMatchObject({ questStates: {} });
  expect(decodeProgress({ ...unlocked, questStates: { unknown: { status: 'active', stepIndex: 0 } } })).toBeNull();
  expect(decodeProgress({ ...unlocked, questStates: { 'first-contact': { status: 'completed', stepIndex: 1 } } })).toBeNull();
  expect(decodeProgress({ ...unlocked, questStates: { 'first-contact': {
    status: 'active', stepIndex: 0, stepProgress: 1,
  } } })).toBeNull();
  expect(decodeProgress({ ...unlocked, schemaVersion: 3, inventory: undefined })).toMatchObject({ inventory: {} });
  expect(decodeProgress({ ...unlocked, inventory: { unknown: 1 } })).toBeNull();
  expect(decodeProgress({ ...unlocked, inventory: { 'field-signal': 2 } })).toBeNull();
  expect(decodeProgress({ ...unlocked, schemaVersion: 4, checkpointId: undefined })).toMatchObject({ checkpointId: null });
  expect(decodeProgress({ ...unlocked, checkpointId: 'unknown' })).toBeNull();
  expect(decodeProgress({ ...unlocked, joinedRoleIds: ['courage'] })).toBeNull();
  expect(decodeProgress({ ...unlocked, joinedRoleIds: ['friendship'] })).toBeNull();
  expect(decodeProgress({ ...unlocked, schemaVersion: 5, joinedRoleIds: undefined,
    flags: ['friendship-met'] })).toMatchObject({ schemaVersion: 8,
    joinedRoleIds: ['friendship'], flags: ['friendship-met', 'companion-met:friendship'] });
  expect(decodeProgress({ ...unlocked, schemaVersion: 6, affinity: undefined,
    joinedRoleIds: ['friendship'], flags: ['companion-met:friendship'] }))
    .toMatchObject({ schemaVersion: 8, affinity: { friendship: 10 } });
  expect(decodeProgress({ ...unlocked, affinity: { courage: 10 } })).toBeNull();
  expect(decodeProgress({ ...unlocked, affinity: { friendship: 101 },
    flags: ['companion-met:friendship'] })).toBeNull();
});
