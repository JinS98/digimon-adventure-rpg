import { expect, it } from 'vitest';
import { defaultProgress, decodeProgress } from './progressData';
import { applyQuestStep } from './questState';
import { claimQuestReward } from './questReward';

it('grants a completed quest reward once and survives a save round trip', () => {
  const base = defaultProgress();
  expect(claimQuestReward(base, 'field-research')).toBe(base);
  const completed = applyQuestStep(base, 'field-research', { kind: 'collect', targetId: 'field-signal' });
  const claimed = claimQuestReward(completed, 'field-research');
  expect(claimed.experience).toBe(5);
  expect(claimed.flags).toContain('quest-reward:field-research');
  expect(claimQuestReward(claimed, 'field-research')).toBe(claimed);
  expect(decodeProgress(JSON.parse(JSON.stringify(claimed)))).toEqual(claimed);
  expect(() => claimQuestReward(base, 'missing' as never)).toThrow();
});

it('caps energy and rejects experience overflow', () => {
  const base = { ...defaultProgress(), energy: 95 };
  const one = applyQuestStep(base, 'first-contact', { kind: 'defeat', targetId: 'roamer-001' });
  const completed = applyQuestStep(one, 'first-contact', { kind: 'meet-role', targetId: 'friendship' });
  expect(claimQuestReward(completed, 'first-contact').energy).toBe(100);
  expect(() => claimQuestReward({ ...completed, experience: Number.MAX_SAFE_INTEGER },
    'first-contact')).toThrow('overflow');
});
