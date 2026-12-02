import { awardCompanionAffinity } from './companionAffinity';
import { claimQuestReward } from './questReward';
import type { ProgressData } from './progressData';

export function claimFriendshipPatrolReward(progress: ProgressData): ProgressData {
  const rewarded = claimQuestReward(progress, 'friendship-patrol');
  if (rewarded === progress) return progress;
  return awardCompanionAffinity(rewarded, 'friendship', 20);
}
