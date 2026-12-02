import { expect, it } from 'vitest';
import { defaultProgress } from './progressData';
import { migrateLegacyProgress } from './legacySaveMigration';

const id = '12345678-1234-1234-1234-123456789abc';
it('maps explicit legacy partner to its role and preserves progress', () => {
  const legacy = { ...defaultProgress('gabumon'), schemaVersion: 6, affinity: undefined, experience: 25 };
  expect(migrateLegacyProgress(legacy, 'hard', id)).toMatchObject({ playerProfile: {
    partnerDigimonId: 'gabumon', replacedCharacterId: 'yamato', storyRoleId: 'friendship',
    crestId: 'friendship', difficulty: 'hard' }, progress: { experience: 25, schemaVersion: 7 } });
});
it('does not guess a role for old or unknown partner data', () => {
  expect(migrateLegacyProgress({ schemaVersion: 0, experience: 1, claimedBattleIds: [] }, 'normal', id)).toBeNull();
  expect(migrateLegacyProgress({ ...defaultProgress(), player: { ...defaultProgress().player,
    partnerId: 'unknown' } }, 'normal', id)).toBeNull();
});
