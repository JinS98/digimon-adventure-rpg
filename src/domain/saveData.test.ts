import { expect, it } from 'vitest';
import { createPlayerProfile, decodeSaveData, encodeSaveData } from './saveData';
import { defaultProgress } from './progressData';

const id = '12345678-1234-1234-1234-123456789abc';
it('round trips a versioned profile and stores its partner only once', () => {
  const playerProfile = createPlayerProfile(id, '한글 Hero', 'gabumon', 'hard');
  const raw = encodeSaveData({ schemaVersion: 1, playerProfile, progress: defaultProgress('gabumon') });
  expect(JSON.parse(raw).progress.player.partnerId).toBeUndefined();
  expect(decodeSaveData(JSON.parse(raw))).toEqual({ schemaVersion: 1, playerProfile,
    progress: defaultProgress('gabumon') });
});
it('rejects mismatched character or crest and invalid names', () => {
  const raw = JSON.parse(encodeSaveData({ schemaVersion: 1,
    playerProfile: createPlayerProfile(id, 'Hero', 'agumon', 'normal'), progress: defaultProgress() }));
  raw.playerProfile.crestId = 'friendship';
  expect(decodeSaveData(raw)).toBeNull();
  expect(() => createPlayerProfile(id, ' ', 'agumon', 'normal')).toThrow();
  expect(() => encodeSaveData({ schemaVersion: 1,
    playerProfile: createPlayerProfile(id, 'Hero', 'agumon', 'normal'),
    progress: defaultProgress('gabumon') })).toThrow('Mismatched partner');
});
