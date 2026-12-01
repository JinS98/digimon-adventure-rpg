import { expect, it } from 'vitest';
import { phaseForHealth } from './bossPhase';

it('changes boss phase at health thresholds and rejects invalid maximum', () => {
  expect(phaseForHealth(120, 120)).toBe(1);
  expect(phaseForHealth(90, 120)).toBe(2);
  expect(phaseForHealth(48, 120)).toBe(3);
  expect(phaseForHealth(0, 120)).toBe(3);
  expect(() => phaseForHealth(100, 0)).toThrow();
});
