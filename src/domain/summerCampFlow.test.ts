import { expect, it } from 'vitest';
import { roleTeams } from './characterResolver';
import { completePrologueBeat, nextPrologueBeat, triggeredPrologueBeat } from './summerCampFlow';

it('advances camp beats in order for seven partner routes and keeps completion idempotent', () => {
  for (const team of roleTeams.filter((entry) => entry.partnerId !== 'gatomon')) {
    let flags: string[] = [];
    expect(completePrologueBeat(team.partnerId, flags, 'crossing')).toBe(flags);
    for (const id of ['unexpected-snow', 'sky-light', 'crossing', 'first-arrival']) {
      expect(nextPrologueBeat(team.partnerId, new Set(flags))?.id).toBe(id);
      expect(triggeredPrologueBeat(team.partnerId, new Set(flags), 'auto')?.id)
        .toBe(id === 'sky-light' || id === 'crossing' ? undefined : id);
      if (id === 'sky-light' || id === 'crossing') {
        expect(triggeredPrologueBeat(team.partnerId, new Set(flags), id)?.id).toBe(id);
        expect(triggeredPrologueBeat(team.partnerId, new Set(flags),
          id === 'sky-light' ? 'crossing' : 'sky-light')).toBeNull();
      }
      flags = completePrologueBeat(team.partnerId, flags, id);
    }
    expect(flags).toEqual(['camp-snow-seen', 'camp-light-seen', 'camp-party-arrived', 'first-arrival-seen']);
    expect(nextPrologueBeat(team.partnerId, new Set(flags))).toBeNull();
    expect(completePrologueBeat(team.partnerId, flags, 'crossing')).toBe(flags);
  }
});

it('starts the light route at home and records the offscreen camp crossing', () => {
  expect(nextPrologueBeat('gatomon', new Set())?.id).toBe('home-light');
  expect(completePrologueBeat('gatomon', [], 'home-light'))
    .toEqual(['light-intro-complete', 'camp-party-arrived']);
});
