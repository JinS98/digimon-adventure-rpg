export const storyFlags = {
  'roamer-defeated': true,
  'boss-defeated': true,
  'friendship-met': true,
  'companion-met:courage': true,
  'companion-met:friendship': true,
  'companion-met:love': true,
  'companion-met:knowledge': true,
  'companion-met:purity': true,
  'companion-met:sincerity': true,
  'companion-met:hope': true,
  'companion-met:light': true,
  'first-contact-complete': true,
  'field-research-complete': true,
  'grove-survey-complete': true,
  'quest-reward:first-contact': true,
  'quest-reward:field-research': true,
  'quest-reward:grove-survey': true,
  'friendship-patrol-complete': true,
  'quest-reward:friendship-patrol': true,
} as const;

export type StoryFlagId = keyof typeof storyFlags;
