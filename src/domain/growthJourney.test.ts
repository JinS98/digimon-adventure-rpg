import { expect, it } from 'vitest';
import { battleRewards } from '../data/battleRewards';
import { experienceForDifficulty } from './difficulty';
import { defaultProgress, unlockEligibleForm } from './progressData';
import { claimReward } from './rewardClaim';
import { experienceProgress } from './experience';
import { recoverBattleEnergy, switchForm } from './formSwitch';
import { loadProgress, saveProgress } from '../storage/progressStorage';

it('carries a first victory through level, unlock, evolution, recovery, and reload', () => {
  let progress = defaultProgress();
  expect(() => switchForm(progress, 'greymon')).toThrow();
  const reward = claimReward({ claimedIds: new Set<string>(), experience: 0 }, 'roamer-001',
    experienceForDifficulty(battleRewards['roamer-001'], 'easy'));
  progress = { ...progress, experience: reward.experience,
    claimedBattleIds: [...reward.claimedIds], flags: ['roamer-defeated'] };
  expect(unlockEligibleForm(progress, 'agumon-greymon')).toBe(progress);
  progress.flags.push('courage-crisis-resolved');
  progress = unlockEligibleForm(progress, 'agumon-greymon');
  expect(experienceProgress(progress.experience).level).toBe(2);
  expect(progress.player.unlockedForms).toContain('greymon');
  progress = switchForm(progress, 'greymon');
  expect(progress.energy).toBe(60);
  progress = recoverBattleEnergy(progress);
  expect(progress.energy).toBe(80);
  let raw: string | null = null;
  const storage = { getItem: () => raw, setItem: (_key: string, value: string) => { raw = value; } };
  expect(saveProgress(storage, progress)).toBe(true);
  expect(loadProgress(storage)).toEqual(progress);
  expect(claimReward(reward, 'roamer-001', 33)).toBe(reward);
});

it('keeps progression valid when evolution energy runs out', () => {
  let progress = defaultProgress();
  progress.experience = 25;
  progress.flags = ['roamer-defeated', 'courage-crisis-resolved'];
  progress = unlockEligibleForm(progress, 'agumon-greymon');
  progress = switchForm(progress, 'greymon');
  progress = switchForm(progress, 'agumon');
  progress = switchForm(progress, 'greymon');
  progress = switchForm(progress, 'agumon');
  expect(progress.energy).toBe(20);
  expect(() => switchForm(progress, 'greymon')).toThrow('Insufficient evolution energy');
  expect(switchForm(recoverBattleEnergy(progress), 'greymon').energy).toBe(0);
});
