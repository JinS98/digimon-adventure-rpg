import { expect, it } from 'vitest';
import { defaultProgress } from './progressData';
import { worldMapView } from './worldMapView';

it('marks current and visited maps from checkpoint and completed exploration', () => {
  const fresh = defaultProgress();
  expect(worldMapView(fresh)).toMatchObject({ currentId: 'sample-field', regions: [
    { id: 'sample-field', visited: true, current: true },
    { id: 'sample-grove', visited: false, current: false },
  ] });
  const grove = { ...fresh, checkpointId: 'grove-entry' as const };
  expect(worldMapView(grove).regions[1]).toMatchObject({ visited: true, current: true });
  const returned = { ...fresh, questStates: { 'grove-survey': {
    status: 'completed' as const, stepIndex: 1, stepProgress: 0 } } };
  expect(worldMapView(returned).regions[1].visited).toBe(true);
});
