import type { ProgressData } from './progressData';
import { applyQuestStep } from './questState';
import { claimQuestReward } from './questReward';

export function reconcileForestQuestForLegacyWin(progress: ProgressData): ProgressData {
  if (!progress.claimedBattleIds.includes('boss-001') || !progress.flags.includes('boss-defeated'))
    return progress;
  return claimQuestReward(applyQuestStep(progress, 'forest-crisis',
    { kind: 'defeat', targetId: 'boss-001' }), 'forest-crisis');
}
