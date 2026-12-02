import type { Attribute } from '../domain/attributes';

export const combatants = {
  agumon: { attribute: 'vaccine', baseHp: 100 },
  gabumon: { attribute: 'free', baseHp: 100 },
  piyomon: { attribute: 'free', baseHp: 100 },
  tentomon: { attribute: 'free', baseHp: 100 },
  palmon: { attribute: 'free', baseHp: 100 },
  gomamon: { attribute: 'free', baseHp: 100 },
  patamon: { attribute: 'free', baseHp: 100 },
  gatomon: { attribute: 'free', baseHp: 100 },
  roamer: { attribute: 'virus', baseHp: 30, chaseSpeed: 30, attack: 8 },
  guardian: { attribute: 'data', baseHp: 120, chaseSpeed: 25, attack: 10 },
} as const satisfies Record<string, { attribute: Attribute; baseHp: number; chaseSpeed?: number; attack?: number }>;
