import { evolutions } from '../data/evolutions';
import { companionTeams, type CompanionRoleId } from '../data/companionTeams';
import { roleTeams } from './characterResolver';
import { companionStatsForStory } from './companionGrowth';
import { evaluateEvolution } from './evolutionCondition';
import type { ProgressData } from './progressData';

export function applyCompanionEvolutionEvent(progress: ProgressData,
  eventId: 'gabumon-garurumon'): ProgressData {
  const evolution = evolutions[eventId];
  const team = companionTeams.find((candidate) => candidate.partnerId === evolution.fromId)!;
  if (progress.player.partnerId === evolution.fromId || !progress.joinedRoleIds.includes(team.roleId)) return progress;
  const playerTeam = roleTeams.find((candidate) => candidate.partnerId === progress.player.partnerId)!;
  const verdict = evaluateEvolution(eventId,
    { partnerId: progress.player.partnerId, roleId: playerTeam.roleId, crestId: playerTeam.roleId },
    companionStatsForStory(team.roleId, new Set(progress.flags)).level, new Set(progress.flags));
  if (!verdict.eligible || verdict.subject !== 'npc') return progress;
  const current = progress.companions[evolution.fromId] ?? [evolution.fromId];
  if (current.includes(evolution.toId)) return progress;
  return { ...progress, companions: { ...progress.companions,
    [evolution.fromId]: [...current, evolution.toId] } };
}

export function companionFormId(roleId: CompanionRoleId,
  unlocked: Readonly<Record<string, readonly string[]>>): string {
  const team = companionTeams.find((candidate) => candidate.roleId === roleId);
  if (!team) throw new Error('Unknown companion role');
  const evolution = evolutions['gabumon-garurumon'];
  return team.partnerId === evolution.fromId && unlocked[team.partnerId]?.includes(evolution.toId)
    ? evolution.toId : team.partnerId;
}
