import { expect, it } from 'vitest';
import { defaultProgress } from './progressData';
import { skillsForForm, switchForm, recoverBattleEnergy } from './formSwitch';

it('switches only unlocked player forms and replaces the equipped skills', () => {
  const base = defaultProgress();
  expect(() => switchForm(base, 'greymon')).toThrow();
  const unlocked = { ...base, player: { ...base.player, unlockedForms: ['agumon', 'greymon'] } };
  const evolved = switchForm(unlocked, 'greymon');
  expect(evolved.player.currentForm).toBe('greymon');
  expect(evolved.energy).toBe(60);
  expect(skillsForForm('greymon')[0]).toBe('mega-flame');
  expect(skillsForForm('agumon')[0]).toBe('ember-burst');
  expect(switchForm(evolved, 'agumon').player.currentForm).toBe('agumon');
  expect(switchForm(evolved, 'agumon').energy).toBe(60);
  expect(switchForm(evolved, 'greymon')).toBe(evolved);
  expect(() => switchForm({ ...unlocked, energy: 39 }, 'greymon')).toThrow('Insufficient evolution energy');
  expect(recoverBattleEnergy(evolved).energy).toBe(80);
  expect(recoverBattleEnergy(unlocked)).toBe(unlocked);
});
