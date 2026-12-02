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

it('prefers a live focus target and falls back when it is defeated', () => {
  const targets = [
    { id: 'near', x: 10, y: 0, hp: 10 },
    { id: 'boss', x: 80, y: 0, hp: 50 },
  ];
  expect(selectCompanionTarget({ x: 0, y: 0 }, targets, 'boss')?.id).toBe('boss');
  expect(selectCompanionTarget({ x: 0, y: 0 }, [{ ...targets[0] }, { ...targets[1], hp: 0 }], 'boss')?.id).toBe('near');
});
