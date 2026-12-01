import { expect, it } from 'vitest';
import { experienceForLevel, levelForExperience } from './experience';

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
