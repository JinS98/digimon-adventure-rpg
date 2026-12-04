import { describe, expect, it } from 'vitest';
import { sampleSkills } from '../../data/skills';
import { battleEffectIds } from '../../data/battleEffects';
import { loadSkillCatalog } from '../../domain/skillCatalog';
import { BattleCastMotion } from './battleCastMotion';

const skills = loadSkillCatalog(sampleSkills, battleEffectIds);

describe('battle cast motion', () => {
  it('draws back, lunges toward aim, then returns to idle', () => {
    const motion = new BattleCastMotion();
    motion.begin(skills.get('ember-burst')!);
    const windup = motion.update(50, { x: 1, y: 0 }, false);
    expect(windup.x).toBeLessThan(0);
    expect(windup.scaleY).toBeGreaterThan(1);
    motion.release();
    const thrust = motion.update(16, { x: 1, y: 0 }, false);
    expect(thrust.x).toBeGreaterThan(0);
    expect(thrust.rotation).toBeGreaterThan(0);
    for (let step = 0; step < 5; step++) motion.update(50, { x: 1, y: 0 }, false);
    expect(motion.update(0, { x: 1, y: 0 }, false)).toEqual({ x: 0, y: 0,
      scaleX: 1, scaleY: 1, rotation: 0 });
  });
});
