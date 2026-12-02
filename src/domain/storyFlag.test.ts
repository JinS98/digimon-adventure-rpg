import { expect, it } from 'vitest';
import { addStoryFlag, isStoryFlag } from './storyFlag';

it('accepts registered story flags once and rejects unknown IDs', () => {
  const empty: string[] = [];
  const added = addStoryFlag(empty, 'friendship-met');
  expect(added).toEqual(['friendship-met']);
  expect(addStoryFlag(added, 'friendship-met')).toBe(added);
  expect(isStoryFlag('__proto__')).toBe(false);
  expect(() => addStoryFlag(empty, 'unknown')).toThrow();
});
