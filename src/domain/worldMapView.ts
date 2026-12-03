import { checkpoints } from '../data/checkpoints';
import { worldMapRegions, type WorldMapRegionId } from '../data/worldMapRegions';
import type { ProgressData } from './progressData';

export function worldMapView(progress: ProgressData): { currentId: WorldMapRegionId;
  regions: Array<{ id: WorldMapRegionId; label: string; visited: boolean; current: boolean }> } {
  const currentId = progress.checkpointId
    ? checkpoints[progress.checkpointId].mapId : 'sample-field';
  const visitedGrove = currentId === 'sample-grove'
    || progress.questStates['grove-survey']?.status === 'completed';
  return { currentId, regions: Object.values(worldMapRegions).map((entry) => ({
    id: entry.id, label: entry.label, current: entry.id === currentId,
    visited: entry.id === 'summer-camp' ? currentId === 'summer-camp'
      || progress.flags.includes('camp-party-arrived')
      : entry.id === 'sample-field' || visitedGrove,
  })) };
}
