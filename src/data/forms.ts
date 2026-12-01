export const formSkillIds = {
  agumon: ['ember-burst', 'guard-break', 'rapid-shot'],
  greymon: ['mega-claw', 'guard-break', 'ember-burst'],
} as const;

export type FormId = keyof typeof formSkillIds;
