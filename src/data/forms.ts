export const formSkillIds = {
  agumon: ['ember-burst', 'guard-break', 'rapid-shot'],
  greymon: ['mega-flame', 'guard-break', 'ember-burst'],
} as const;

export type FormId = keyof typeof formSkillIds;

export const formHealthBonus: Record<FormId, number> = { agumon: 0, greymon: 24 };
