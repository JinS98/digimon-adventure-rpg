import { expect, it } from 'vitest';
import { defaultProgress } from '../domain/progressData';
import { loadProgress, saveProgress } from './progressStorage';

it('loads a saved progress record and handles damaged storage', () => {
  let value: string | null = null;
  const storage = { getItem: () => value, setItem: (_key: string, next: string) => { value = next; } };
  const progress = defaultProgress();
  progress.experience = 25;
  expect(saveProgress(storage, progress)).toBe(true);
  expect(loadProgress(storage)).toEqual(progress);
  value = '{broken';
  expect(loadProgress(storage)).toEqual(defaultProgress());
  expect(saveProgress(null, progress)).toBe(false);
});
