import { lightIntroQuest, resolveSummerCampRoute, summerCampQuest } from '../data/summerCamp';
import type { PartnerId } from './characterResolver';
import { addStoryFlag } from './storyFlag';

type PrologueBeat = typeof summerCampQuest.beats[number] | typeof lightIntroQuest.beats[number];

export function nextPrologueBeat(partnerId: PartnerId, flags: ReadonlySet<string>): PrologueBeat | null {
  const quest = resolveSummerCampRoute(partnerId).quest;
  return quest.beats.find((beat) => !flags.has(beat.completionFlag)) ?? null;
}

export function completePrologueBeat(partnerId: PartnerId, flags: readonly string[], beatId: string): string[] {
  const beat = nextPrologueBeat(partnerId, new Set(flags));
  if (!beat || beat.id !== beatId) return flags as string[];
  const completed = addStoryFlag(flags, beat.completionFlag);
  // The seven camp children cross offscreen while the light-route player waits at home.
  return partnerId === 'gatomon' ? addStoryFlag(completed, 'camp-party-arrived') : completed;
}
