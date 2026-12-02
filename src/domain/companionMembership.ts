import { companionTeams, type CompanionRoleId } from '../data/companionTeams';
import type { ProgressData } from './progressData';
import { addStoryFlag } from './storyFlag';
import { awardCompanionAffinity } from './companionAffinity';

export function meetCompanion(progress: ProgressData, roleId: CompanionRoleId): ProgressData {
  const team = companionTeams.find((entry) => entry.roleId === roleId);
  if (!team) throw new Error(`Unknown companion role ID: ${roleId}`);
  if (team.partnerId === progress.player.partnerId) return progress;
  if (progress.joinedRoleIds.includes(roleId) && progress.flags.includes(team.contactFlag)) return progress;
  const joined = updateCompanionMembership({ ...progress,
    flags: addStoryFlag(progress.flags, team.contactFlag) }, roleId, 'join');
  return progress.affinity[roleId] === undefined
    ? awardCompanionAffinity(joined, roleId, 10) : joined;
}

export function updateCompanionMembership(progress: ProgressData, roleId: CompanionRoleId,
  action: 'join' | 'leave'): ProgressData {
  const team = companionTeams.find((entry) => entry.roleId === roleId);
  if (!team) throw new Error(`Unknown companion role ID: ${roleId}`);
  if (team.partnerId === progress.player.partnerId) return progress;
  const joined = progress.joinedRoleIds.includes(roleId);
  if (action === 'join') {
    if (joined || !progress.flags.includes(team.contactFlag)) return progress;
    return { ...progress, joinedRoleIds: [...progress.joinedRoleIds, roleId] };
  }
  if (!joined) return progress;
  return { ...progress, joinedRoleIds: progress.joinedRoleIds.filter((id) => id !== roleId) };
}
