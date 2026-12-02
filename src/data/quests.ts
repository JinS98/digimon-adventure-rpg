export const quests = {
  'first-contact': {
    id: 'first-contact',
    chapterId: 'prototype',
    steps: [
      { id: 'defeat-roamer', kind: 'defeat' as const, targetId: 'roamer-001', count: 1 },
      { id: 'meet-friendship', kind: 'meet-role' as const, targetId: 'friendship' },
    ],
    completionFlag: 'first-contact-complete',
    reward: { experience: 15, energy: 20 },
  },
  'field-research': {
    id: 'field-research', chapterId: 'prototype',
    steps: [{ id: 'collect-signal', kind: 'collect' as const, targetId: 'field-signal', count: 1 }],
    completionFlag: 'field-research-complete',
    reward: { experience: 5, energy: 0 },
  },
  'grove-survey': {
    id: 'grove-survey', chapterId: 'prototype',
    steps: [{ id: 'enter-grove', kind: 'explore' as const, targetId: 'sample-grove' }],
    completionFlag: 'grove-survey-complete',
    reward: { experience: 10, energy: 0 },
  },
} as const;

export type QuestId = keyof typeof quests;
export type QuestDefinition = {
  id: string; chapterId: string;
  steps: readonly { id: string; kind: 'defeat' | 'meet-role' | 'collect' | 'explore'; targetId: string; count?: number }[];
  completionFlag: string;
  reward: { experience: number; energy: number };
};
