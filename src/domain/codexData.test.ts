import { expect, it } from 'vitest';
import { defaultProgress, decodeProgress } from './progressData';
import { discoverDigimon } from './codexData';
import { codexEntries } from '../data/codexEntries';

it('has unique data IDs and persists a discovery once', () => {
  expect(new Set(codexEntries.map((entry) => entry.id)).size).toBe(12);
  const progress = defaultProgress('gabumon');
  expect(progress.discoveredDigimonIds).toEqual(['gabumon']);
  const discovered = discoverDigimon(progress, 'roamer');
  expect(discoverDigimon(discovered, 'roamer')).toBe(discovered);
  expect(decodeProgress(discovered)?.discoveredDigimonIds).toEqual(['gabumon', 'roamer']);
});

it('migrates known old sightings and rejects unknown IDs', () => {
  const old = { ...defaultProgress(), schemaVersion: 7, discoveredDigimonIds: undefined,
    claimedBattleIds: ['roamer-001'] };
  expect(decodeProgress(old)?.discoveredDigimonIds).toEqual(['agumon', 'roamer']);
  expect(decodeProgress({ ...defaultProgress(), discoveredDigimonIds: ['unknown'] })).toBeNull();
  expect(() => discoverDigimon(defaultProgress(), 'unknown' as never)).toThrow();
});
