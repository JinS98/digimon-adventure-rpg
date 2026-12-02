import { checkpoints, type CheckpointId } from '../data/checkpoints';
import type { ProgressData } from './progressData';

export function setCheckpoint(progress: ProgressData, checkpointId: CheckpointId): ProgressData {
  if (!Object.hasOwn(checkpoints, checkpointId)) throw new Error('Unknown checkpoint ID');
  return progress.checkpointId === checkpointId ? progress : { ...progress, checkpointId };
}

export function resolveCheckpoint(checkpointId: string | null) {
  if (checkpointId === null) return null;
  if (!Object.hasOwn(checkpoints, checkpointId)) throw new Error('Unknown checkpoint ID');
  return checkpoints[checkpointId as CheckpointId];
}
