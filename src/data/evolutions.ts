export const evolutions = {
  'agumon-greymon': { fromId: 'agumon', toId: 'greymon', minLevel: 2,
    roleId: 'courage', crestId: 'courage', requiredFlags: ['roamer-defeated'],
    skillIds: ['guard-break', 'ember-burst', 'rapid-shot'] },
} as const;
