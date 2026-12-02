import { expect, it } from 'vitest';
import { defaultProgress, decodeProgress } from './progressData';
import { setCheckpoint, resolveCheckpoint } from './checkpoint';

it('stores a stable checkpoint ID and restores its map and spawn', () => {
  const base = defaultProgress();
  const saved = setCheckpoint(base, 'grove-entry');
  expect(resolveCheckpoint(saved.checkpointId)).toMatchObject({ mapId: 'sample-grove', x: 160, y: 180 });
  expect(setCheckpoint(saved, 'grove-entry')).toBe(saved);
  expect(decodeProgress(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
  expect(resolveCheckpoint(null)).toBeNull();
  expect(() => setCheckpoint(base, 'missing' as never)).toThrow();
});
