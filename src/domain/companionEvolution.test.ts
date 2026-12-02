import { expect, it } from 'vitest';
import { defaultProgress } from './progressData';
import { applyCompanionEvolutionEvent, companionFormId } from './companionEvolution';

it('unlocks the joined NPC partner after its story event, once only', () => {
  const progress = defaultProgress();
  progress.flags = ['companion-met:friendship', 'first-contact-complete'];
  expect(applyCompanionEvolutionEvent(progress, 'gabumon-garurumon')).toBe(progress);
  progress.joinedRoleIds = ['friendship'];
  const evolved = applyCompanionEvolutionEvent(progress, 'gabumon-garurumon');
  expect(evolved.companions.gabumon).toEqual(['gabumon', 'garurumon']);
  expect(companionFormId('friendship', evolved.companions)).toBe('garurumon');
  expect(applyCompanionEvolutionEvent(evolved, 'gabumon-garurumon')).toBe(evolved);
  const player = defaultProgress('gabumon');
  player.flags = progress.flags;
  expect(applyCompanionEvolutionEvent(player, 'gabumon-garurumon')).toBe(player);
});
