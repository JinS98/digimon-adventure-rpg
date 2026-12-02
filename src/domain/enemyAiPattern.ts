import type { Difficulty } from './difficulty';

export type EnemyAiPattern = {
  chaseMultiplier: number;
  warningMs: number;
  cooldownMs: number;
  attackRange: number;
};

export const enemyAiPatterns: Record<Difficulty, EnemyAiPattern> = {
  easy: { chaseMultiplier: 0.8, warningMs: 900, cooldownMs: 1600, attackRange: 80 },
  normal: { chaseMultiplier: 1, warningMs: 600, cooldownMs: 1200, attackRange: 90 },
  hard: { chaseMultiplier: 1.2, warningMs: 450, cooldownMs: 900, attackRange: 110 },
};
