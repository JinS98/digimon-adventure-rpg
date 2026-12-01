import { formSkillIds, type FormId } from '../data/forms';
import type { ProgressData } from './progressData';

export function switchForm(progress: ProgressData, target: FormId): ProgressData {
  if (!Object.hasOwn(formSkillIds, target) || !progress.player.unlockedForms.includes(target)) {
    throw new Error('Form is locked or unknown');
  }
  if (progress.player.currentForm === target) return progress;
  return { ...progress, player: { ...progress.player, currentForm: target } };
}

export function skillsForForm(form: FormId): readonly [string, string, string] {
  if (!Object.hasOwn(formSkillIds, form)) throw new Error('Unknown form');
  return formSkillIds[form];
}
