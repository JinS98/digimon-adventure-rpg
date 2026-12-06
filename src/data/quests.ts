export const quests = {
  'first-contact': {
    id: 'first-contact',
    title: '첫 만남',
    chapterId: 'prototype',
    steps: [
      { id: 'defeat-roamer', kind: 'defeat' as const, targetId: 'roamer-001', count: 1, label: '순찰 몬스터 처치' },
      { id: 'meet-friendship', kind: 'meet-role' as const, targetId: 'friendship', label: '우정 동료와 대화' },
    ],
    completionFlag: 'first-contact-complete',
    reward: { experience: 15, energy: 20 },
  },
  'field-research': {
    id: 'field-research', title: '필드 조사', chapterId: 'prototype',
    steps: [{ id: 'collect-signal', kind: 'collect' as const, targetId: 'field-signal', count: 1, label: '디지털 신호 조각 수집' }],
    completionFlag: 'field-research-complete',
    reward: { experience: 5, energy: 0 },
  },
  'grove-survey': {
    id: 'grove-survey', title: '숲 탐험', chapterId: 'prototype',
    steps: [{ id: 'enter-grove', kind: 'explore' as const, targetId: 'sample-grove', label: '숲에 들어가기' }],
    completionFlag: 'grove-survey-complete',
    reward: { experience: 10, energy: 0 },
  },
  'friendship-patrol': {
    id: 'friendship-patrol', title: '우정 동료와 순찰', chapterId: 'prototype',
    steps: [
      { id: 'meet-friendship-for-patrol', kind: 'meet-role' as const, targetId: 'friendship', label: '우정 동료와 합류' },
      { id: 'defeat-roamer-together', kind: 'defeat' as const, targetId: 'roamer-001', count: 1, label: '함께 순찰 몬스터 처치' },
    ],
    completionFlag: 'friendship-patrol-complete',
    reward: { experience: 10, energy: 10 },
  },
  'forest-crisis': {
    id: 'forest-crisis', title: '숲의 위기', chapterId: 'prototype',
    requiresFlags: ['roamer-defeated', 'grove-survey-complete'],
    steps: [{ id: 'defeat-kuwagamon', kind: 'defeat' as const,
      targetId: 'boss-001', count: 1, label: '쿠와가몬을 멈추기' }],
    completionFlag: 'forest-crisis-complete',
    reward: { experience: 30, energy: 20 },
  },
} as const;

export type QuestId = keyof typeof quests;
export type QuestDefinition = {
  id: string; title?: string; chapterId: string;
  requiresFlags?: readonly string[];
  steps: readonly { id: string; kind: 'defeat' | 'meet-role' | 'collect' | 'explore'; targetId: string; count?: number; label?: string }[];
  completionFlag: string;
  reward: { experience: number; energy: number };
};
