import { expect, it } from 'vitest';
import { combatants } from '../data/combatants';
import { battleRewards } from '../data/battleRewards';
import { attributeMultiplier } from './attributes';
import { calculateDamage } from './combatStats';
import { difficultyProfiles, experienceForDifficulty, type Difficulty } from './difficulty';
import { enemyAiPatterns } from './enemyAiPattern';
import { statsForLevel } from './levelStats';

it('keeps sample enemy durability and attack pressure ordered by difficulty', () => {
  const levels = ['easy', 'normal', 'hard'] as const;
  for (const enemyId of ['roamer', 'guardian'] as const) {
    const enemy = combatants[enemyId];
    const durability = levels.map((difficulty) => {
      const profile = difficultyProfiles[difficulty];
      const hp = Math.round(enemy.baseHp * profile.enemyHp);
      const player = statsForLevel(2);
      const damage = calculateDamage(player.attack, 2,
        attributeMultiplier(combatants.agumon.attribute, enemy.attribute));
      const enemyDamage = calculateDamage(enemy.attack, player.defense, profile.enemyAttack);
      expect(damage).toBeGreaterThan(0);
      expect(enemyDamage).toBeGreaterThan(0);
      return { hp, hits: Math.ceil(hp / damage), enemyDamage };
    });
    expect(durability[0].hp).toBeLessThan(durability[1].hp);
    expect(durability[1].hp).toBeLessThan(durability[2].hp);
    expect(durability[0].hits).toBeLessThanOrEqual(durability[1].hits);
    expect(durability[1].hits).toBeLessThan(durability[2].hits);
    expect(durability[0].enemyDamage).toBeLessThan(durability[1].enemyDamage);
    expect(durability[1].enemyDamage).toBeLessThan(durability[2].enemyDamage);
  }
});

it('keeps AI warning time and encounter rewards within the sample balance bounds', () => {
  const levels: Difficulty[] = ['easy', 'normal', 'hard'];
  expect(levels.map((id) => enemyAiPatterns[id].warningMs)).toEqual([900, 600, 450]);
  expect(levels.map((id) => experienceForDifficulty(battleRewards['roamer-001'], id)))
    .toEqual([33, 25, 25]);
  expect(levels.map((id) => experienceForDifficulty(battleRewards['boss-001'], id)))
    .toEqual([130, 100, 100]);
});
