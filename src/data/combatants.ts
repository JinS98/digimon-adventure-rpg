import type { Attribute } from '../domain/attributes';

export const combatants = {
  agumon: { attribute: 'vaccine', baseHp: 100 },
  roamer: { attribute: 'virus', baseHp: 30, chaseSpeed: 30, attack: 8 },
  guardian: { attribute: 'data', baseHp: 120, chaseSpeed: 25, attack: 10 },
} as const satisfies Record<string, { attribute: Attribute; baseHp: number; chaseSpeed?: number; attack?: number }>;
