import { expect, it } from 'vitest';
import { quests } from '../data/quests';
import { roleTeams, resolveActiveTeams } from './characterResolver';
import { defaultProgress } from './progressData';
import { applyQuestStep } from './questState';
import { questSignalMatches, resolveQuestTarget, validateQuestDefinition } from './questCondition';

it('keeps the required role objective reachable on all eight partner routes', () => {
  const quest = quests['first-contact'];
  const joined = new Set(roleTeams.map((team) => team.roleId));
  for (const team of roleTeams) {
    const target = resolveQuestTarget(quest.steps[1], team.partnerId, joined);
    expect(target).toBe(team.roleId === 'friendship' ? 'player' : 'npc');
    const afterBattle = applyQuestStep(defaultProgress(team.partnerId), 'first-contact',
      { kind: 'defeat', targetId: 'roamer-001' }, joined);
    if (team.roleId === 'friendship') {
      expect(resolveActiveTeams(team.partnerId, joined).npcTeams.some((npc) => npc.roleId === 'friendship')).toBe(false);
      expect(afterBattle.questStates['first-contact']).toEqual({ status: 'completed', stepIndex: 2 });
      expect(afterBattle.flags).toContain('first-contact-complete');
      expect(applyQuestStep(afterBattle, 'first-contact',
        { kind: 'meet-role', targetId: 'friendship' }, joined)).toBe(afterBattle);
    } else {
      expect(afterBattle.questStates['first-contact']).toEqual({ status: 'active', stepIndex: 1 });
      const completed = applyQuestStep(afterBattle, 'first-contact',
        { kind: 'meet-role', targetId: 'friendship' }, joined);
      expect(completed.questStates['first-contact']).toEqual({ status: 'completed', stepIndex: 2 });
    }
  }
});

it('rejects unknown references and does not accept a missing or wrong NPC signal', () => {
  const quest = quests['first-contact'];
  expect(() => validateQuestDefinition({ ...quest, steps: [quest.steps[0], quest.steps[0]] })).toThrow();
  expect(() => validateQuestDefinition({ ...quest, steps: [
    { id: 'bad', kind: 'meet-role', targetId: 'unknown' },
  ] })).toThrow();
  expect(() => validateQuestDefinition({ ...quest, steps: [
    { id: 'bad', kind: 'defeat', targetId: 'unknown' },
  ] })).toThrow();
  expect(resolveQuestTarget(quest.steps[1], 'agumon', new Set())).toBe('unavailable');
  expect(questSignalMatches(quest.steps[1], { kind: 'meet-role', targetId: 'friendship' },
    'agumon', new Set())).toBe(false);
  const afterBattle = applyQuestStep(defaultProgress(), 'first-contact',
    { kind: 'defeat', targetId: 'roamer-001' });
  expect(applyQuestStep(afterBattle, 'first-contact',
    { kind: 'meet-role', targetId: 'courage' })).toBe(afterBattle);
});
