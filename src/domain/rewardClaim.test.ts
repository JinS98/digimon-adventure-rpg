import { expect, it } from 'vitest';
import { claimReward } from './rewardClaim';

it('grants a reward once per encounter ID and rejects invalid values', () => {
  const initial = { claimedIds: new Set<string>(), experience: 0 };
  const claimed = claimReward(initial, 'roamer-001', 25);
  expect(claimed.experience).toBe(25);
  expect(claimReward(claimed, 'roamer-001', 25)).toBe(claimed);
  expect(claimReward(claimed, 'boss-001', 100).experience).toBe(125);
  expect(() => claimReward(initial, '', 25)).toThrow();
  expect(() => claimReward(initial, 'roamer-001', -1)).toThrow();
});
