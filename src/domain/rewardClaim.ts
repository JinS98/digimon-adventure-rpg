export type RewardClaim = { claimedIds: ReadonlySet<string>; experience: number };

export function claimReward(state: RewardClaim, encounterId: string, experience: number): RewardClaim {
  if (!encounterId.trim() || !Number.isSafeInteger(experience) || experience < 0) throw new Error('Invalid reward');
  if (state.claimedIds.has(encounterId)) return state;
  return { claimedIds: new Set([...state.claimedIds, encounterId]), experience: state.experience + experience };
}
