import { expect, it } from 'vitest';
import { experienceForLevel, levelForExperience, experienceProgress } from './experience';

it('uses exact level thresholds and caps at level 60', () => {
  expect(experienceForLevel(1)).toBe(0);
  expect(experienceForLevel(2)).toBe(20);
  expect(levelForExperience(19)).toBe(1);
  expect(levelForExperience(20)).toBe(2);
  expect(levelForExperience(125)).toBe(3);
  expect(levelForExperience(999999)).toBe(60);
  expect(() => experienceForLevel(0)).toThrow();
  expect(() => levelForExperience(-1)).toThrow();
});

it('reports progress to the next level and a full bar at the cap', () => {
  expect(experienceProgress(0)).toEqual({ level: 1, nextLevel: 2, remaining: 20, percent: 0 });
  expect(experienceProgress(10)).toEqual({ level: 1, nextLevel: 2, remaining: 10, percent: 50 });
  expect(experienceProgress(20)).toEqual({ level: 2, nextLevel: 3, remaining: 60, percent: 0 });
  expect(experienceProgress(999999)).toEqual({ level: 60, nextLevel: null, remaining: 0, percent: 100 });
});
