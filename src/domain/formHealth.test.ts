import { describe, expect, it } from 'vitest';
import { maxHealthForForm, rescaleHealthForForm } from './formHealth';

describe('form health', () => {
  it('gives Greymon a level-specific health bonus and preserves the health ratio', () => {
    expect(maxHealthForForm(2, 'agumon')).toBe(108);
    expect(maxHealthForForm(2, 'greymon')).toBe(132);
    expect(rescaleHealthForForm({ current: 54, max: 108 }, 2, 'greymon'))
      .toEqual({ current: 66, max: 132 });
    expect(rescaleHealthForForm({ current: 66, max: 132 }, 2, 'agumon'))
      .toEqual({ current: 54, max: 108 });
  });

  it('does not heal a defeated form and recovers an invalid health record safely', () => {
    expect(rescaleHealthForForm({ current: 0, max: 108 }, 2, 'greymon'))
      .toEqual({ current: 0, max: 132 });
    expect(rescaleHealthForForm({ current: 20, max: 0 }, 2, 'greymon'))
      .toEqual({ current: 132, max: 132 });
  });
});
