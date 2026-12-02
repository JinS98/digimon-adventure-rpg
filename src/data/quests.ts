export const quests = {
  'first-contact': {
    id: 'first-contact',
    chapterId: 'prototype',
    steps: [
      { id: 'defeat-roamer', kind: 'defeat' as const, targetId: 'roamer-001', count: 1 },
      { id: 'meet-friendship', kind: 'meet-role' as const, targetId: 'friendship' },
    ],
    completionFlag: 'first-contact-complete',
  },
} as const;

export type QuestId = keyof typeof quests;
export type QuestDefinition = {
  id: string; chapterId: string;
  steps: readonly { id: string; kind: 'defeat' | 'meet-role'; targetId: string; count?: number }[];
  completionFlag: string;
};
