import { expect, it } from 'vitest';
import { defaultProgress } from '../domain/progressData';
import { createPlayerProfile } from '../domain/saveData';
import { getSaveSlot, openSaveDatabase, putSaveSlot } from './indexedDbSaveStorage';

it('rejects unavailable storage and out-of-range slots', async () => {
  await expect(openSaveDatabase(undefined)).rejects.toThrow('unavailable');
  const fake = {} as IDBDatabase;
  const save = { schemaVersion: 1 as const,
    playerProfile: createPlayerProfile('12345678-1234-1234-1234-123456789abc', 'Hero', 'agumon', 'normal'),
    progress: defaultProgress() };
  await expect(putSaveSlot(fake, 0, save)).rejects.toThrow('Invalid slot');
  await expect(getSaveSlot(fake, 4)).rejects.toThrow('Invalid slot');
});
