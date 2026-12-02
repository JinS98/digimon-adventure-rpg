import { expect, it } from 'vitest';
import { selectCompanionTarget } from './companionTarget';

it('selects the nearest living target and breaks ties by ID', () => {
  expect(selectCompanionTarget({ x: 0, y: 0 }, [
    { id: 'b', x: 10, y: 0, hp: 2 }, { id: 'a', x: -10, y: 0, hp: 1 },
    { id: 'dead', x: 1, y: 0, hp: 0 },
  ])?.id).toBe('a');
});

it('returns no target for dead or malformed candidates and invalid origin', () => {
  expect(selectCompanionTarget({ x: 0, y: 0 }, [{ id: 'x', x: 1, y: 0, hp: 0 }])).toBeNull();
  expect(selectCompanionTarget({ x: NaN, y: 0 }, [{ id: 'x', x: 1, y: 0, hp: 2 }])).toBeNull();
  expect(selectCompanionTarget({ x: 0, y: 0 }, [{ id: '', x: 1, y: 0, hp: 2 },
    { id: 'bad', x: Infinity, y: 0, hp: 2 }])).toBeNull();
});
