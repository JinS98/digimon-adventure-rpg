import { expect, it } from 'vitest';
import { sampleSkills } from '../data/skills';
import { loadSkillCatalog } from './skillCatalog';
import { battleEffectIds } from '../data/battleEffects';
import { advanceSkillTiming, beginSkillCast } from './skillTiming';

it('completes casts and prevents recast until the cooldown ends', () => {
  const skill = loadSkillCatalog(sampleSkills, battleEffectIds).get('ember-burst')!;
  const state = { cooldowns: new Map<string, number>(), casting: null as { skillId: string; remainingMs: number } | null };
  expect(beginSkillCast(state, skill)).toBe(true);
  expect(beginSkillCast(state, skill)).toBe(false);
  expect(advanceSkillTiming(state, 199)).toBeNull();
  expect(advanceSkillTiming(state, 1)).toBe(skill.id);
  expect(beginSkillCast(state, skill)).toBe(false);
  advanceSkillTiming(state, -1);
  expect(state.cooldowns.get(skill.id)).toBe(1600);
  advanceSkillTiming(state, 1600);
  expect(beginSkillCast(state, skill)).toBe(true);
});
