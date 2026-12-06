import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { defaultProgress, decodeProgress, unlockEligibleForm } from './progressData';
import { meetCompanion } from './companionMembership';
import { applyQuestStep, reconcileMetRoleQuestSteps } from './questState';
import { claimQuestReward } from './questReward';
import { claimFriendshipPatrolReward } from './companionQuest';
import { bossEncounterAvailable, canResolveCourageCrisis } from './bossEncounter';
import { claimReward } from './rewardClaim';
import { switchForm } from './formSwitch';
import { QuestTracker } from '../components/QuestTracker';
import { reconcileForestQuestForLegacyWin } from './forestQuestMigration';

it('connects early NPC meeting, first win, boss decision, quest rewards and a save round trip', () => {
  let progress = defaultProgress();
  expect(renderToStaticMarkup(<QuestTracker progress={progress} />)).not.toContain('숲의 위기');
  progress = claimQuestReward(applyQuestStep(progress, 'grove-survey',
    { kind: 'explore', targetId: 'sample-grove' }), 'grove-survey');
  progress = meetCompanion(progress, 'friendship');
  expect(applyQuestStep(progress, 'first-contact',
    { kind: 'meet-role', targetId: 'friendship' })).toBe(progress);
  progress = applyQuestStep(progress, 'friendship-patrol',
    { kind: 'meet-role', targetId: 'friendship' });
  const roamer = claimReward({ claimedIds: new Set<string>(), experience: progress.experience },
    'roamer-001', 25);
  progress = { ...progress, experience: roamer.experience,
    claimedBattleIds: [...roamer.claimedIds], flags: [...progress.flags, 'roamer-defeated'] };
  progress = claimQuestReward(applyQuestStep(progress, 'first-contact',
    { kind: 'defeat', targetId: 'roamer-001' }), 'first-contact');
  expect(progress.questStates['first-contact'].status).toBe('completed');
  progress = claimFriendshipPatrolReward(applyQuestStep(progress, 'friendship-patrol',
    { kind: 'defeat', targetId: 'roamer-001' }));
  expect(bossEncounterAvailable(new Set(progress.flags))).toBe(true);
  expect(renderToStaticMarkup(<QuestTracker progress={progress} />)).toContain('숲의 위기');
  expect(canResolveCourageCrisis(progress)).toBe(true);
  progress = unlockEligibleForm({ ...progress, flags: [...progress.flags, 'courage-crisis-resolved'] },
    'agumon-greymon');
  progress = switchForm(progress, 'greymon');
  const boss = claimReward({ claimedIds: new Set(progress.claimedBattleIds),
    experience: progress.experience }, 'boss-001', 100);
  progress = { ...progress, experience: boss.experience,
    claimedBattleIds: [...boss.claimedIds], flags: [...progress.flags, 'boss-defeated'] };
  progress = claimQuestReward(applyQuestStep(progress, 'forest-crisis',
    { kind: 'defeat', targetId: 'boss-001' }), 'forest-crisis');
  expect(progress.flags).toContain('forest-crisis-complete');
  expect(progress.flags).toContain('quest-reward:forest-crisis');
  expect(progress.experience).toBe(190);
  expect(claimQuestReward(progress, 'forest-crisis')).toBe(progress);
  expect(claimReward(boss, 'boss-001', 100)).toBe(boss);
  expect(bossEncounterAvailable(new Set(progress.flags))).toBe(false);
  expect(decodeProgress(JSON.parse(JSON.stringify(progress)))).toEqual(progress);
});

it('reconciles a saved first-contact step after the companion was already met', () => {
  let progress = meetCompanion(defaultProgress(), 'friendship');
  progress = applyQuestStep(progress, 'first-contact',
    { kind: 'defeat', targetId: 'roamer-001' }, new Set(['friendship']));
  // An older slot may have stopped at the meeting step before the auto advance rule existed.
  progress = { ...progress, questStates: { ...progress.questStates,
    'first-contact': { status: 'active', stepIndex: 1 } } };
  const loaded = decodeProgress(JSON.parse(JSON.stringify(progress)));
  expect(loaded).not.toBeNull();
  const reconciled = claimQuestReward(reconcileMetRoleQuestSteps(loaded!), 'first-contact');
  expect(reconciled.questStates['first-contact'].status).toBe('completed');
  expect(reconciled.experience).toBe(15);
  expect(reconcileMetRoleQuestSteps(reconciled)).toBe(reconciled);
});

it('migrates a Day 15 boss win into the new forest quest once', () => {
  const oldSave = { ...defaultProgress(), experience: 100,
    claimedBattleIds: ['boss-001'],
    flags: ['grove-survey-complete', 'roamer-defeated', 'boss-defeated'] };
  expect(reconcileForestQuestForLegacyWin(defaultProgress())).toEqual(defaultProgress());
  const migrated = reconcileForestQuestForLegacyWin(oldSave);
  expect(migrated.experience).toBe(130);
  expect(migrated.flags).toContain('quest-reward:forest-crisis');
  expect(migrated.questStates['forest-crisis'].status).toBe('completed');
  expect(reconcileForestQuestForLegacyWin(migrated)).toBe(migrated);
  expect(decodeProgress(JSON.parse(JSON.stringify(migrated)))).toEqual(migrated);
});
