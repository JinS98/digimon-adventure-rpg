import { companionTeams, type CompanionRoleId } from '../data/companionTeams';
import type { ProgressData } from './progressData';

export function awardCompanionAffinity(progress: ProgressData,
  roleId: CompanionRoleId, amount: number): ProgressData {
  const team = companionTeams.find((candidate) => candidate.roleId === roleId);
  if (!team || !Number.isSafeInteger(amount) || amount <= 0) throw new Error('Invalid affinity award');
  if (team.partnerId === progress.player.partnerId || !progress.joinedRoleIds.includes(roleId)) return progress;
  const current = progress.affinity[roleId] ?? 0;
  const next = Math.min(100, current + amount);
  if (next === current) return progress;
  return { ...progress, affinity: { ...progress.affinity, [roleId]: next } };
}
