import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { roleTeams, resolveActiveTeams } from './characterResolver';
import { defaultProgress, decodeProgress, unlockEligibleForm } from './progressData';
import { claimReward } from './rewardClaim';
import { battleRewards } from '../data/battleRewards';
import { applyQuestStep } from './questState';
import { claimQuestReward } from './questReward';
import { executeStoryEvent } from './storyEvent';
import { storyEvents } from '../data/storyEvents';
import { dialogues } from '../data/dialogues';
import { resolveDialogue } from './dialogue';
import { evaluateEvolution } from './evolutionCondition';
import { collectItem } from './itemCollection';
import { setCheckpoint, resolveCheckpoint } from './checkpoint';
import { unlockedJournalEntries } from './storyJournal';
import { QuestTracker } from '../components/QuestTracker';
import { StoryJournal } from '../components/StoryJournal';

it('carries all eight partner routes through event, dialogue, quests, evolution, save, and HUD', () => {
  const joined = new Set(roleTeams.map((team) => team.roleId));
  for (const team of roleTeams) {
    const active = resolveActiveTeams(team.partnerId, joined);
    expect(active.npcTeams).toHaveLength(7);
    expect(active.npcTeams.some((npc) => npc.roleId === team.roleId)).toBe(false);

    let progress = defaultProgress(team.partnerId);
    expect(evaluateEvolution('agumon-greymon', {
      partnerId: team.partnerId, roleId: team.roleId, crestId: team.roleId,
    }, 2, new Set()).eligible).toBe(false);

    const battle = claimReward({ claimedIds: new Set<string>(), experience: 0 },
      'roamer-001', battleRewards['roamer-001']);
    progress = { ...progress, experience: battle.experience,
      claimedBattleIds: [...battle.claimedIds], flags: ['roamer-defeated'] };
    progress = unlockEligibleForm(progress, 'agumon-greymon');
    progress = applyQuestStep(progress, 'first-contact',
      { kind: 'defeat', targetId: 'roamer-001' }, joined);
    const friendshipIsPlayer = team.roleId === 'friendship';
    expect(progress.questStates['first-contact'].status)
      .toBe(friendshipIsPlayer ? 'completed' : 'active');

    const event = executeStoryEvent(storyEvents['friendship-contact'], {
      partnerId: team.partnerId, flags: new Set(progress.flags), joinedRoleIds: joined,
    });
    expect(event.executed).toBe(true);
    const actor = event.commands.find((command) => command.kind === 'start-dialogue');
    expect(actor).toMatchObject({ actor: friendshipIsPlayer ? 'player' : 'npc' });
    expect(event.commands.find((command) => command.kind === 'move-actor'))
      .toMatchObject({ actor: friendshipIsPlayer ? 'player' : 'npc' });
    const lines = resolveDialogue(dialogues['friendship-greeting'], {
      playerName: '모험가', partnerName: team.partnerId, partnerId: team.partnerId,
      flags: new Set(progress.flags),
    });
    expect(lines.filter((line) => line.id.startsWith('greeting-'))).toHaveLength(1);
    expect(lines[0].speaker).toBe(friendshipIsPlayer ? 'player' : 'friendship');

    progress = { ...progress, flags: [...event.flags] };
    if (!friendshipIsPlayer) progress = applyQuestStep(progress, 'first-contact',
      { kind: 'meet-role', targetId: 'friendship' }, joined);
    expect(progress.questStates['first-contact'].status).toBe('completed');
    progress = claimQuestReward(progress, 'first-contact');
    expect(claimQuestReward(progress, 'first-contact')).toBe(progress);
    expect(progress.flags).toContain('first-contact-complete');
    expect(evaluateEvolution('agumon-greymon', {
      partnerId: team.partnerId, roleId: team.roleId, crestId: team.roleId,
    }, 2, new Set(progress.flags)).eligible).toBe(false);
    progress = unlockEligibleForm({ ...progress,
      flags: [...progress.flags, 'courage-crisis-resolved'] }, 'agumon-greymon');
    expect(evaluateEvolution('agumon-greymon', {
      partnerId: team.partnerId, roleId: team.roleId, crestId: team.roleId,
    }, 2, new Set(progress.flags))).toMatchObject({ eligible: true,
      subject: team.partnerId === 'agumon' ? 'player' : 'npc' });
    if (team.partnerId === 'agumon') expect(progress.player.unlockedForms).toContain('greymon');
    else expect(progress.companions.agumon).toContain('greymon');

    progress = collectItem(progress, 'field-signal');
    progress = claimQuestReward(applyQuestStep(progress, 'field-research',
      { kind: 'collect', targetId: 'field-signal' }), 'field-research');
    progress = setCheckpoint(progress, 'grove-entry');
    progress = claimQuestReward(applyQuestStep(progress, 'grove-survey',
      { kind: 'explore', targetId: 'sample-grove' }), 'grove-survey');
    expect(resolveCheckpoint(progress.checkpointId)?.mapId).toBe('sample-grove');
    expect(unlockedJournalEntries(new Set(progress.flags))).toHaveLength(4);
    expect(renderToStaticMarkup(<QuestTracker progress={progress} />)).toContain('완료');
    expect(renderToStaticMarkup(<StoryJournal progress={progress} />)).toContain('숲의 입구');
    expect(decodeProgress(JSON.parse(JSON.stringify(progress)))).toEqual(progress);
  }
});

it('keeps an unmet role event and invalid save from advancing the story', () => {
  const progress = defaultProgress('agumon');
  const event = executeStoryEvent({ ...storyEvents['friendship-contact'],
    requiresFlags: ['roamer-defeated'] }, {
    partnerId: 'agumon', flags: new Set(progress.flags),
  });
  expect(event.executed).toBe(false);
  expect(event.commands).toEqual([]);
  expect(applyQuestStep(progress, 'first-contact',
    { kind: 'meet-role', targetId: 'friendship' })).toBe(progress);
  expect(decodeProgress({ ...progress, questStates: {
    ...progress.questStates,
    'first-contact': { status: 'completed', stepIndex: 1 },
  } })).toBeNull();
});
