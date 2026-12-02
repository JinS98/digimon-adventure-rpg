import { expect, it } from 'vitest';
import { defaultProgress } from './progressData';
import { useItem } from './itemUse';

it('uses one recovery byte and caps energy at 100', () => {
  const progress = defaultProgress();
  progress.energy = 85;
  progress.inventory['recovery-byte'] = 2;
  expect(useItem(progress, 'recovery-byte')).toMatchObject({ ok: true, restoredEnergy: 15,
    progress: { energy: 100, inventory: { 'recovery-byte': 1 } } });
  expect(progress.energy).toBe(85);
});

it('does not consume unavailable, key, or unnecessary items', () => {
  const progress = defaultProgress();
  progress.inventory['field-signal'] = 1;
  progress.inventory['recovery-byte'] = 1;
  expect(useItem(progress, 'field-signal')).toEqual({ ok: false, reason: 'not-consumable' });
  expect(useItem(progress, 'recovery-byte')).toEqual({ ok: false, reason: 'energy-full' });
  progress.energy = 50;
  delete progress.inventory['recovery-byte'];
  expect(useItem(progress, 'recovery-byte')).toEqual({ ok: false, reason: 'out-of-stock' });
  expect(useItem(progress, 'unknown' as never)).toEqual({ ok: false, reason: 'unknown-item' });
});
