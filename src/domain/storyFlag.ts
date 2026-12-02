import { storyFlags, type StoryFlagId } from '../data/storyFlags';

export function isStoryFlag(value: string): value is StoryFlagId {
  return Object.hasOwn(storyFlags, value);
}

export function addStoryFlag(flags: readonly string[], flag: string): string[] {
  if (!isStoryFlag(flag)) throw new Error('Unknown story flag');
  return flags.includes(flag) ? flags as string[] : [...flags, flag];
}
