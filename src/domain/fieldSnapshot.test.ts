import { expect, it } from 'vitest';
import { createFieldSnapshot, parseFieldSnapshot } from './fieldSnapshot';

it('captures independent versioned field state and rejects damaged data', () => {
  const position = { x: 320, y: 180 };
  const monsters = new Map([['roamer-001', 515]]);
  const snapshot = createFieldSnapshot('sample-field', position, 'down', monsters, new Map([['roamer-001', 1500]]));
  position.x = 999;
  monsters.set('roamer-001', 600);
  expect(snapshot.position.x).toBe(320);
  expect(snapshot.monsterPositions['roamer-001']).toBe(515);
  expect(parseFieldSnapshot(snapshot)).toEqual(snapshot);
  expect(parseFieldSnapshot({ ...snapshot, schemaVersion: 2 })).toBeNull();
  expect(parseFieldSnapshot({ ...snapshot, position: { x: NaN, y: 180 } })).toBeNull();
  expect(parseFieldSnapshot({ ...snapshot, encounterCooldowns: { 'roamer-001': -1 } })).toBeNull();
});
