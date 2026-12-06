import { expect, it } from 'vitest';
import { bossEncounterAvailable, canResolveCourageCrisis, kuwagamonPatterns } from './bossEncounter';
import { decodeProgress, defaultProgress } from './progressData';

it('reveals Kuwagamon after forest survey and first win, then hides the defeated boss', () => {
  expect(bossEncounterAvailable(new Set(['grove-survey-complete']))).toBe(false);
  expect(bossEncounterAvailable(new Set(['roamer-defeated']))).toBe(false);
  expect(bossEncounterAvailable(new Set(['roamer-defeated', 'grove-survey-complete']))).toBe(true);
  expect(bossEncounterAvailable(new Set(['roamer-defeated', 'grove-survey-complete', 'boss-defeated'])))
    .toBe(false);
});

it('requires courage, level, energy and story before the first crisis choice', () => {
  const progress = defaultProgress();
  progress.flags = ['roamer-defeated', 'grove-survey-complete'];
  progress.experience = 25;
  expect(canResolveCourageCrisis(progress)).toBe(true);
  expect(canResolveCourageCrisis({ ...progress, energy: 39 })).toBe(false);
  expect(canResolveCourageCrisis({ ...progress, experience: 0 })).toBe(false);
  expect(canResolveCourageCrisis({ ...progress, player: { ...progress.player,
    unlockedForms: ['agumon', 'greymon'] } })).toBe(false);
  const legacy = decodeProgress({ ...progress, schemaVersion: 8, player: { ...progress.player,
    unlockedForms: ['agumon', 'greymon'], currentForm: 'greymon' } });
  expect(legacy?.player.currentForm).toBe('greymon');
  expect(legacy && canResolveCourageCrisis(legacy)).toBe(false);
});

it('distinguishes the three boss attack spreads', () => {
  expect(kuwagamonPatterns[1].angles).toHaveLength(1);
  expect(kuwagamonPatterns[2].angles).toHaveLength(3);
  expect(kuwagamonPatterns[3].angles).toHaveLength(5);
});
