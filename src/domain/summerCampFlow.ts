import { firstArrivalBeat, lightIntroQuest, resolveSummerCampRoute, summerCampQuest } from '../data/summerCamp';
import type { PartnerId } from './characterResolver';
import { addStoryFlag } from './storyFlag';

type PrologueBeat = typeof summerCampQuest.beats[number] | typeof lightIntroQuest.beats[number]
  | typeof firstArrivalBeat;

export function nextPrologueBeat(partnerId: PartnerId, flags: ReadonlySet<string>): PrologueBeat | null {
  const quest = resolveSummerCampRoute(partnerId).quest;
  const campBeat = quest.beats.find((beat) => !flags.has(beat.completionFlag));
  if (campBeat) return campBeat;
  return partnerId !== 'gatomon' && !flags.has(firstArrivalBeat.completionFlag)
    ? firstArrivalBeat : null;
}

export type PrologueTrigger = 'auto' | 'sky-light' | 'crossing';

export function triggeredPrologueBeat(partnerId: PartnerId, flags: ReadonlySet<string>,
  trigger: PrologueTrigger): PrologueBeat | null {
  const next = nextPrologueBeat(partnerId, flags);
  if (!next) return null;
  return (trigger === 'auto'
    ? next.id !== 'sky-light' && next.id !== 'crossing'
    : next.id === trigger) ? next : null;
}

export function completePrologueBeat(partnerId: PartnerId, flags: readonly string[], beatId: string): string[] {
  const beat = nextPrologueBeat(partnerId, new Set(flags));
  if (!beat || beat.id !== beatId) return flags as string[];
  const completed = addStoryFlag(flags, beat.completionFlag);
  // The seven camp children cross offscreen while the light-route player waits at home.
  return partnerId === 'gatomon' ? addStoryFlag(completed, 'camp-party-arrived') : completed;
}
