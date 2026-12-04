export const battleEffects = {
  'warm-flash': { key: 'fx-warm-flash', path: 'assets/effects/warm-flash-frames.png',
    projectileScale: 0.52, impactScale: 0.86 },
  'impact-flash': { key: 'fx-impact-flash', path: 'assets/effects/impact-flash-frames.png',
    projectileScale: 0.55, impactScale: 0.85 },
  'cool-flash': { key: 'fx-cool-flash', path: 'assets/effects/cool-flash-frames.png',
    projectileScale: 0.48, impactScale: 0.78 },
  'mega-flame': { key: 'fx-mega-flame', path: 'assets/effects/mega-flame-frames.png',
    projectileScale: 0.95, impactScale: 1.28 },
} as const;

export type BattleEffectId = keyof typeof battleEffects;
export const battleEffectIds: ReadonlySet<string> = new Set(Object.keys(battleEffects));

export function isBattleEffectId(id: string): id is BattleEffectId {
  return Object.hasOwn(battleEffects, id);
}
