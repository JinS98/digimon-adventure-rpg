import { describe, expect, it } from 'vitest';
import { roleTeams } from '../domain/characterResolver';
import { resolveDialogue } from '../domain/dialogue';
import { isStoryFlag } from '../domain/storyFlag';
import { dialogues } from './dialogues';
import { lightIntroQuest, resolveSummerCampRoute, summerCampQuest } from './summerCamp';

describe('summer camp prologue data', () => {
  it('keeps the official event order and connects each objective to a valid dialogue and flag', () => {
    expect(summerCampQuest.beats.map((beat) => beat.id))
      .toEqual(['unexpected-snow', 'sky-light', 'crossing']);
    expect(summerCampQuest.nextEventId).toBe('first-encounter');
    expect(lightIntroQuest.joinRequiresFlags).toEqual(['camp-party-arrived', 'light-intro-complete']);
    for (const quest of [summerCampQuest, lightIntroQuest]) {
      expect(quest.beats.at(-1)?.completionFlag).toBe(quest.completionFlag);
      for (const beat of quest.beats) {
        expect(beat.objective.length).toBeGreaterThan(0);
        expect(isStoryFlag(beat.completionFlag)).toBe(true);
        expect(dialogues[beat.dialogueId].id).toBe(beat.dialogueId);
      }
    }
  });

  it('replaces one camp child with the player in each of the seven camp routes', () => {
    for (const team of roleTeams.filter((entry) => entry.roleId !== 'light')) {
      const route = resolveSummerCampRoute(team.partnerId);
      expect(route.quest.id).toBe('summer-camp');
      expect(route.playerAtCamp).toBe(true);
      expect(route.npcRoleIds).toHaveLength(6);
      expect(route.npcRoleIds).not.toContain(team.roleId);
      expect(route.npcRoleIds).not.toContain('light');
      const lines = summerCampQuest.beats.flatMap((beat) => resolveDialogue(dialogues[beat.dialogueId], {
        playerName: '테스터', partnerName: '파트너', partnerId: team.partnerId, flags: new Set(),
      }));
      expect(lines.some((line) => line.speaker === 'player' && line.id.startsWith('snow-player-'))).toBe(true);
      expect(lines.every((line) => !line.text.includes('{{'))).toBe(true);
      expect(lines.every((line) => line.speaker !== 'light')).toBe(true);
      const arrival = resolveDialogue(dialogues['first-world-arrival'], {
        playerName: '테스터', partnerName: '파트너', partnerId: team.partnerId, flags: new Set(),
      });
      expect(arrival).toHaveLength(2);
      expect(arrival.some((line) => line.text.includes('테스터') || line.text.includes('파트너'))).toBe(true);
    }
  });

  it('starts the light route at home and keeps its late join separate from the camp cast', () => {
    const route = resolveSummerCampRoute('gatomon');
    expect(route.quest.id).toBe('light-home-intro');
    expect(route.playerAtCamp).toBe(false);
    expect(route.npcRoleIds).toHaveLength(7);
    expect(route.npcRoleIds).not.toContain('light');
    const lines = resolveDialogue(dialogues['light-home-intro'], {
      playerName: '빛 플레이어', partnerName: '가트몬', partnerId: 'gatomon', flags: new Set(),
    });
    expect(lines).toHaveLength(2);
    expect(lines.every((line) => line.speaker === 'player')).toBe(true);
    expect(lines.some((line) => line.text.includes('빛 플레이어'))).toBe(true);
    expect(lines.some((line) => line.text.includes('가트몬'))).toBe(true);
  });
});
