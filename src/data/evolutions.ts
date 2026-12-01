export const evolutions = {
  'agumon-greymon': { fromId: 'agumon', toId: 'greymon', minLevel: 2,
    roleId: 'courage', crestId: 'courage', requiredFlags: ['roamer-defeated'],
    skillIds: ['mega-claw', 'guard-break', 'ember-burst'] },
} as const;
