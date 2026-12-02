import { describe,it,expect } from 'vitest';
import { difficultyProfiles as p, isDifficulty, experienceForDifficulty } from './difficulty';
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

describe('difficulty reward scaling', () => {
  it('rounds experience and rejects invalid base rewards', () => {
    expect(experienceForDifficulty(25, 'easy')).toBe(33);
    expect(experienceForDifficulty(25, 'normal')).toBe(25);
    expect(experienceForDifficulty(25, 'hard')).toBe(25);
    expect(() => experienceForDifficulty(-1, 'easy')).toThrow();
    expect(() => experienceForDifficulty(25, '__proto__' as never)).toThrow();
  });
});
