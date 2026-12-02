export const storyFlags = {
  'roamer-defeated': true,
  'boss-defeated': true,
  'friendship-met': true,
  'first-contact-complete': true,
  'field-research-complete': true,
  'grove-survey-complete': true,
  'quest-reward:first-contact': true,
  'quest-reward:field-research': true,
  'quest-reward:grove-survey': true,
} as const;

export type StoryFlagId = keyof typeof storyFlags;
