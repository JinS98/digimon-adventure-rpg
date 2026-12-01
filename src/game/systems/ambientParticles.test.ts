import { expect, it } from 'vitest';
import { updateAmbientParticles } from './ambientParticles';

it('drifts ambient particles and wraps their lifetime', () => {
  const particles = [{ originX: 100, originY: 100, age: 1990, x: 100, y: 100 }];
  updateAmbientParticles(particles, 20);
  expect(particles[0].age).toBe(10);
  expect(particles[0].y).toBeCloseTo(99.98);
  updateAmbientParticles(particles, -100);
  expect(particles[0].age).toBe(10);
  updateAmbientParticles(particles, 1000);
  expect(particles[0].age).toBe(60);
});
