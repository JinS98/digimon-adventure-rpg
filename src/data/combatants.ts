import type { Attribute } from '../domain/attributes';

export const combatants = {
  agumon: { attribute: 'vaccine' },
  roamer: { attribute: 'virus' },
} as const satisfies Record<string, { attribute: Attribute }>;
