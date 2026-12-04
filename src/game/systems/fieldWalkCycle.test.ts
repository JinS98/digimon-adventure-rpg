import { describe, expect, it } from 'vitest';
import { advanceFieldWalk, fieldWalkFrame, type FieldWalkState } from './fieldWalkCycle';

describe('field walk cycle', () => {
  it('alternates three stride frames and settles on the last facing idle frame', () => {
    const state: FieldWalkState = { direction: 'down', elapsedMs: 0 };
    expect(advanceFieldWalk(state, 2, 0, 50)).toBe(fieldWalkFrame('right', 1));
    advanceFieldWalk(state, 2, 0, 50);
    expect(advanceFieldWalk(state, 2, 0, 50)).toBe(fieldWalkFrame('right', 2));
    advanceFieldWalk(state, 2, 0, 50);
    expect(advanceFieldWalk(state, 2, 0, 50)).toBe(fieldWalkFrame('right', 3));
    expect(advanceFieldWalk(state, 0, 0, 16)).toBe(fieldWalkFrame('right', 0));
    expect(state.elapsedMs).toBe(0);
  });
});
