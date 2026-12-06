export const evolutions = {
  'agumon-greymon': { fromId: 'agumon', toId: 'greymon', minLevel: 2,
    roleId: 'courage', crestId: 'courage', requiredFlags: ['courage-crisis-resolved'],
    skillIds: ['mega-flame', 'guard-break', 'ember-burst'] },
  'gabumon-garurumon': { fromId: 'gabumon', toId: 'garurumon', minLevel: 2,
    roleId: 'friendship', crestId: 'friendship', requiredFlags: ['first-contact-complete'],
    skillIds: ['guard-break', 'rapid-shot', 'ember-burst'] },
} as const;
