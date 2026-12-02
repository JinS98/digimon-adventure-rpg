import type { StoryFlagId } from './storyFlags';

export type JournalEntry = {
  id: string; title: string; summary: string; requiredFlags: readonly StoryFlagId[];
};

// Original prototype recaps; no dialogue or prose is copied from the anime.
export const journalEntries = [
  { id: 'first-victory', title: '첫 승리', summary: '순찰 몬스터를 물리치고 탐험의 실마리를 찾았다.',
    requiredFlags: ['roamer-defeated'] },
  { id: 'signal-piece', title: '신호 조각', summary: '필드에서 디지털 신호 조각을 발견했다.',
    requiredFlags: ['field-research-complete'] },
  { id: 'friendship-contact', title: '동료와의 접점', summary: '우정의 역할과 함께 다음 길을 살폈다.',
    requiredFlags: ['first-contact-complete'] },
  { id: 'grove-survey', title: '숲의 입구', summary: '새로운 숲 지역에 발을 들였다.',
    requiredFlags: ['grove-survey-complete'] },
] as const satisfies readonly JournalEntry[];
