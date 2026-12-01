import { expect, it } from 'vitest';
import { sampleSkills } from '../data/skills';
import { loadSkillCatalog } from './skillCatalog';

it('loads ID keyed skills and rejects duplicates or invalid numbers', () => {
  const catalog = loadSkillCatalog(sampleSkills);
  expect([...catalog.keys()]).toEqual(['ember-burst', 'guard-break', 'rapid-shot', 'mega-claw']);
  expect(catalog.get('ember-burst')?.projectileSpeed).toBe(300);
  expect(() => loadSkillCatalog([sampleSkills[0], sampleSkills[0]])).toThrow();
  expect(() => loadSkillCatalog([{ ...sampleSkills[0] as object, damage: Number.NaN }])).toThrow();
  expect(() => loadSkillCatalog({})).toThrow();
});
