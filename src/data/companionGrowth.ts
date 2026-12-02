import type { CompanionRoleId } from './companionTeams';
import type { StoryFlagId } from './storyFlags';

export const companionGrowthFlags: Record<CompanionRoleId, readonly StoryFlagId[]> = {
  courage: ['boss-defeated'],
  friendship: ['first-contact-complete', 'boss-defeated'],
  love: ['grove-survey-complete', 'boss-defeated'],
  knowledge: ['boss-defeated'],
  purity: ['boss-defeated'],
  sincerity: ['boss-defeated'],
  hope: ['boss-defeated'],
  light: ['boss-defeated'],
};
