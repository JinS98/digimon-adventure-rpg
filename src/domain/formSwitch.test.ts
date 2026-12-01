import { expect, it } from 'vitest';
import { defaultProgress } from './progressData';
import { skillsForForm, switchForm } from './formSwitch';

it('switches only unlocked player forms and replaces the equipped skills', () => {
  const base = defaultProgress();
  expect(() => switchForm(base, 'greymon')).toThrow();
  const unlocked = { ...base, player: { ...base.player, unlockedForms: ['agumon', 'greymon'] } };
  const evolved = switchForm(unlocked, 'greymon');
  expect(evolved.player.currentForm).toBe('greymon');
  expect(skillsForForm('greymon')[0]).toBe('mega-claw');
  expect(skillsForForm('agumon')[0]).toBe('ember-burst');
  expect(switchForm(evolved, 'agumon').player.currentForm).toBe('agumon');
  expect(switchForm(evolved, 'greymon')).toBe(evolved);
});
