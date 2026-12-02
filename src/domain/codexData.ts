import { encounters } from '../data/encounters';
import { isCodexId, type CodexId } from '../data/codexEntries';
import type { ProgressData } from './progressData';

export function discoverDigimon(progress: ProgressData, id: CodexId): ProgressData {
  if (!isCodexId(id)) throw new Error('Unknown codex ID');
  if (progress.discoveredDigimonIds.includes(id)) return progress;
  return { ...progress, discoveredDigimonIds: [...progress.discoveredDigimonIds, id] };
}

export function migrateCodexDiscoveries(progress: Pick<ProgressData,
  'player' | 'companions' | 'claimedBattleIds'>): CodexId[] {
  const candidateIds = [progress.player.partnerId, ...progress.player.unlockedForms,
    ...Object.keys(progress.companions), ...Object.values(progress.companions).flat(),
    ...progress.claimedBattleIds.flatMap((id) => Object.hasOwn(encounters, id)
      ? [encounters[id as keyof typeof encounters].enemyId] : [])];
  return [...new Set(candidateIds.filter(isCodexId))];
}
