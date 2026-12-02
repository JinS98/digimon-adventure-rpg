import { companionTeams } from '../data/companionTeams';
import { resolveActiveTeams, type PartnerId } from './characterResolver';

export function resolveCompanionCandidates(partnerId: PartnerId, joinedRoleIds: ReadonlySet<string>) {
  const active = new Set(resolveActiveTeams(partnerId, joinedRoleIds).npcTeams.map((team) => team.roleId));
  return companionTeams.filter((team) => active.has(team.roleId));
}
