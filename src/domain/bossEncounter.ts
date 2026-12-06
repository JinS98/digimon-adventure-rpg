import type { BossPhase } from './bossPhase';
import type { ProgressData } from './progressData';
import { levelForExperience } from './experience';

export const courageCrisisFlag = 'courage-crisis-resolved';

export function bossEncounterAvailable(flags: ReadonlySet<string>): boolean {
  return flags.has('roamer-defeated') && flags.has('grove-survey-complete')
    && !flags.has('boss-defeated');
}

export function canResolveCourageCrisis(progress: ProgressData): boolean {
  return progress.player.partnerId === 'agumon'
    && !progress.player.unlockedForms.includes('greymon')
    && levelForExperience(progress.experience) >= 2 && progress.energy >= 40
    && bossEncounterAvailable(new Set(progress.flags));
}

export const kuwagamonPatterns: Record<BossPhase, { name: string; angles: readonly number[];
  warningMultiplier: number; cooldownMultiplier: number }> = {
  1: { name: '가위 팔', angles: [0], warningMultiplier: 1.3, cooldownMultiplier: 1.15 },
  2: { name: '쌍날개 연사', angles: [-0.23, 0, 0.23], warningMultiplier: 1.15, cooldownMultiplier: 1 },
  3: { name: '난무', angles: [-0.4, -0.2, 0, 0.2, 0.4], warningMultiplier: 1, cooldownMultiplier: 0.85 },
};
