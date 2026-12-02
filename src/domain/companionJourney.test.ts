import { expect, it } from 'vitest';
import { roleTeams } from './characterResolver';
import { resolveCompanionCandidates } from './companionTeams';
import { meetCompanion, updateCompanionMembership } from './companionMembership';
import { selectBattleParty, isBattleParty } from './battleParty';
import { createBattleContext, parseBattleContext } from './battleContext';
import { createFieldSnapshot } from './fieldSnapshot';
import { applyCompanionEvolutionEvent } from './companionEvolution';
import { decodeProgress, defaultProgress } from './progressData';
import { applyQuestStep } from './questState';
import { claimFriendshipPatrolReward } from './companionQuest';

it('keeps the replaced team out of companion candidates, party, evolution and saves on all eight paths', () => {
  const everyRole = new Set(roleTeams.map((team) => team.roleId));
  const field = createFieldSnapshot('sample-field', { x: 320, y: 180 }, 'down', new Map(), new Map());
  for (const playerTeam of roleTeams) {
    const candidates = resolveCompanionCandidates(playerTeam.partnerId, everyRole);
    expect(candidates).toHaveLength(7);
    expect(candidates.some((team) => team.roleId === playerTeam.roleId)).toBe(false);
    let progress = defaultProgress(playerTeam.partnerId);
    for (const team of candidates) progress = meetCompanion(progress, team.roleId);
    expect(progress.joinedRoleIds).toHaveLength(7);
    expect(progress.affinity[playerTeam.roleId]).toBeUndefined();
    expect(progress.joinedRoleIds.every((id) => progress.affinity[id] === 10)).toBe(true);
    const party = selectBattleParty(playerTeam.partnerId, new Set(progress.joinedRoleIds));
    expect(party).toHaveLength(2);
    expect(isBattleParty(playerTeam.partnerId, party)).toBe(true);
    expect(isBattleParty(playerTeam.partnerId, [playerTeam.roleId])).toBe(false);
    expect(isBattleParty(playerTeam.partnerId, [party[0], party[0]])).toBe(false);
    const context = createBattleContext('roamer-001', 'normal', field,
      playerTeam.partnerId, new Set(progress.joinedRoleIds));
    expect(parseBattleContext(context)?.companionRoleIds).toEqual(party);
    progress = { ...progress, flags: [...progress.flags, 'first-contact-complete'] };
    const evolved = applyCompanionEvolutionEvent(progress, 'gabumon-garurumon');
    expect(evolved.companions.gabumon?.includes('garurumon') ?? false)
      .toBe(playerTeam.partnerId !== 'gabumon');
    expect(decodeProgress(JSON.parse(JSON.stringify(evolved)))).toEqual(evolved);
    const left = updateCompanionMembership(evolved, party[0], 'leave');
    const rejoined = updateCompanionMembership(left, party[0], 'join');
    expect(rejoined.joinedRoleIds).toHaveLength(7);
    expect(rejoined.affinity[party[0]]).toBe(10);
  }
});

it('completes the optional joint quest without replaying its reward', () => {
  const met = meetCompanion(defaultProgress(), 'friendship');
  const started = applyQuestStep(met, 'friendship-patrol',
    { kind: 'meet-role', targetId: 'friendship' }, new Set(met.joinedRoleIds));
  const completed = applyQuestStep(started, 'friendship-patrol',
    { kind: 'defeat', targetId: 'roamer-001' }, new Set(started.joinedRoleIds));
  const rewarded = claimFriendshipPatrolReward(completed);
  expect(rewarded.affinity.friendship).toBe(30);
  expect(claimFriendshipPatrolReward(rewarded)).toBe(rewarded);
});
