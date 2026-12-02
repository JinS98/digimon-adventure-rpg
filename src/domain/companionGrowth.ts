import { companionTeams, type CompanionRoleId } from '../data/companionTeams';
import { companionGrowthFlags } from '../data/companionGrowth';

export function companionStatsForStory(roleId: CompanionRoleId, flags: ReadonlySet<string>) {
  const team = companionTeams.find((candidate) => candidate.roleId === roleId);
  if (!team) throw new Error('Unknown companion role');
  const level = 1 + companionGrowthFlags[roleId].filter((flag) => flags.has(flag)).length;
  return { level, maxHp: team.maxHp + (level - 1) * 10, attackBonus: (level - 1) * 2 };
}
