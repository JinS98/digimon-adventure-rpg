import { expect, it } from 'vitest';
import { advanceStoryActorMovement } from './storyActorMovement';

it('moves at bounded speed, arrives, and refuses blocked or invalid targets', () => {
  const actor = { x: 0, y: 0 };
  expect(advanceStoryActorMovement(actor, { x: 60, y: 0 }, 1000, () => true)).toBe('moving');
  expect(actor.x).toBe(3);
  for (let i = 0; i < 20; i += 1) advanceStoryActorMovement(actor, { x: 60, y: 0 }, 50, () => true);
  expect(actor.x).toBe(60);
  expect(advanceStoryActorMovement(actor, { x: 60, y: 0 }, 16, () => true)).toBe('arrived');
  expect(advanceStoryActorMovement(actor, { x: 70, y: 0 }, 16, () => false)).toBe('blocked');
  expect(actor.x).toBe(60);
  expect(advanceStoryActorMovement(actor, { x: NaN, y: 0 }, 16, () => true)).toBe('blocked');
});
