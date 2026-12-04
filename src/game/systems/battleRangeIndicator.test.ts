import { describe, expect, it } from 'vitest';
import { sampleSkills } from '../../data/skills';
import { battleEffectIds } from '../../data/battleEffects';
import { loadSkillCatalog } from '../../domain/skillCatalog';
import { skillRangePolygon } from './battleRangeIndicator';

const skills = loadSkillCatalog(sampleSkills, battleEffectIds);

describe('skill range polygon', () => {
  it('uses the catalog distance and melee hit cone', () => {
    const origin = { x: 180, y: 180 };
    const aim = { x: 1, y: 0 };
    const melee = skillRangePolygon(skills.get('guard-break')!, origin, aim);
    expect(melee).toHaveLength(18);
    expect(melee[0]).toEqual(origin);
    expect(Math.hypot(melee[1].x - origin.x, melee[1].y - origin.y)).toBeCloseTo(70);
    expect(melee.at(-1)!.y).toBeGreaterThan(origin.y);
    const rapid = skillRangePolygon(skills.get('rapid-shot')!, origin, aim);
    const flame = skillRangePolygon(skills.get('ember-burst')!, origin, aim);
    const mega = skillRangePolygon(skills.get('mega-flame')!, origin, aim);
    expect(rapid[1].x).toBe(440);
    expect(flame[1].x).toBe(500);
    expect(mega[1].x).toBe(520);
    expect(mega[0].y - mega[3].y).toBeGreaterThan(flame[0].y - flame[3].y);
  });
});
