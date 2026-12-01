import { expect, it } from 'vitest';
import { attributeMultiplier } from './attributes';

it('applies the vaccine-virus-data cycle and neutral free attribute', () => {
  expect(attributeMultiplier('vaccine', 'virus')).toBe(1.25);
  expect(attributeMultiplier('virus', 'data')).toBe(1.25);
  expect(attributeMultiplier('data', 'vaccine')).toBe(1.25);
  expect(attributeMultiplier('virus', 'vaccine')).toBe(0.8);
  expect(attributeMultiplier('free', 'virus')).toBe(1);
  expect(attributeMultiplier('vaccine', 'vaccine')).toBe(1);
});
