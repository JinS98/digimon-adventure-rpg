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

export function companionAffinityBonus(score: number): { attack: number; healing: number } {
  if (!Number.isSafeInteger(score) || score < 0 || score > 100) throw new Error('Invalid affinity score');
  if (score >= 80) return { attack: 3, healing: 6 };
  if (score >= 50) return { attack: 2, healing: 4 };
  if (score >= 20) return { attack: 1, healing: 2 };
  return { attack: 0, healing: 0 };
}
