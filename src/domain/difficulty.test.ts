import { describe,it,expect } from 'vitest';
import { difficultyProfiles as p, isDifficulty } from './difficulty';
describe('difficulty',()=>{it('normal is baseline',()=>expect(p.normal.enemyHp).toBe(1));it('hard hits harder',()=>expect(p.hard.enemyAttack).toBeGreaterThan(p.easy.enemyAttack));});

describe('difficulty input boundary', () => {
  it('accepts every configured difficulty ID', () => {
    for (const id of Object.keys(p)) expect(isDifficulty(id)).toBe(true);
  });

  it('rejects unknown and inherited property names', () => {
    expect(isDifficulty('nightmare')).toBe(false);
    expect(isDifficulty('__proto__')).toBe(false);
    expect(isDifficulty('')).toBe(false);
  });
});
