import { formSkillIds, type FormId } from '../data/forms';
import type { ProgressData } from './progressData';

export const MAX_FORM_ENERGY = 100;
export const EVOLUTION_COST = 40;
export const BATTLE_EXIT_RECOVERY = 20;

export function switchForm(progress: ProgressData, target: FormId): ProgressData {
  if (!Object.hasOwn(formSkillIds, target) || !progress.player.unlockedForms.includes(target)) {
    throw new Error('Form is locked or unknown');
  }
  if (progress.player.currentForm === target) return progress;
  const evolving = target !== progress.player.partnerId;
  if (evolving && progress.energy < EVOLUTION_COST) throw new Error('Insufficient evolution energy');
  return { ...progress, energy: progress.energy - (evolving ? EVOLUTION_COST : 0),
    player: { ...progress.player, currentForm: target } };
}

export function recoverBattleEnergy(progress: ProgressData): ProgressData {
  const energy = Math.min(MAX_FORM_ENERGY, progress.energy + BATTLE_EXIT_RECOVERY);
  return energy === progress.energy ? progress : { ...progress, energy };
}

export function skillsForForm(form: FormId): readonly [string, string, string] {
  if (!Object.hasOwn(formSkillIds, form)) throw new Error('Unknown form');
  return formSkillIds[form];
}
