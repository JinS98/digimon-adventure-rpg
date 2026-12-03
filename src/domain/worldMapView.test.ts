import { expect, it } from 'vitest';
import { defaultProgress } from './progressData';
import { worldMapView } from './worldMapView';

it('marks current and visited maps from checkpoint and completed exploration', () => {
  const fresh = defaultProgress();
  expect(worldMapView(fresh)).toMatchObject({ currentId: 'sample-field', regions: [
    { id: 'summer-camp', visited: false, current: false },
    { id: 'sample-field', visited: true, current: true },
    { id: 'sample-grove', visited: false, current: false },
  ] });
  const grove = { ...fresh, checkpointId: 'grove-entry' as const };
  expect(worldMapView(grove).regions[2]).toMatchObject({ visited: true, current: true });
  const returned = { ...fresh, questStates: { 'grove-survey': {
    status: 'completed' as const, stepIndex: 1, stepProgress: 0 } } };
  expect(worldMapView(returned).regions[2].visited).toBe(true);
  expect(worldMapView({ ...fresh, checkpointId: 'camp-start' }).regions[0])
    .toMatchObject({ visited: true, current: true });
});
