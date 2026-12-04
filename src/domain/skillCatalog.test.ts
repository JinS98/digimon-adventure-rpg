import { expect, it } from 'vitest';
import { sampleSkills } from '../data/skills';
import { loadSkillCatalog } from './skillCatalog';
import { battleEffectIds } from '../data/battleEffects';

it('loads ID keyed skills and rejects duplicates or invalid numbers', () => {
  const catalog = loadSkillCatalog(sampleSkills, battleEffectIds);
  expect([...catalog.keys()]).toEqual(['ember-burst', 'guard-break', 'rapid-shot', 'mega-flame']);
  expect(catalog.get('ember-burst')?.projectileSpeed).toBe(300);
  expect(() => loadSkillCatalog([sampleSkills[0], sampleSkills[0]], battleEffectIds)).toThrow();
  expect(() => loadSkillCatalog([{ ...sampleSkills[0] as object, damage: Number.NaN }], battleEffectIds)).toThrow();
  expect(() => loadSkillCatalog([{ ...sampleSkills[0] as object, effectId: 'missing-fx' }], battleEffectIds)).toThrow();
  expect(() => loadSkillCatalog({}, battleEffectIds)).toThrow();
});
