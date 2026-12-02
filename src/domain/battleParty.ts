import { companionTeams, type CompanionRoleId } from '../data/companionTeams';
import { resolveCompanionCandidates } from './companionTeams';
import type { PartnerId } from './characterResolver';

export const MAX_BATTLE_COMPANIONS = 2;

export function selectBattleParty(partnerId: PartnerId,
  joinedRoleIds: ReadonlySet<string>): CompanionRoleId[] {
  return resolveCompanionCandidates(partnerId, joinedRoleIds)
    .slice(0, MAX_BATTLE_COMPANIONS).map((team) => team.roleId);
}

export function isBattleParty(partnerId: PartnerId, roleIds: unknown): roleIds is CompanionRoleId[] {
  return Array.isArray(roleIds) && roleIds.length <= MAX_BATTLE_COMPANIONS
    && roleIds.every((id) => typeof id === 'string'
      && companionTeams.some((team) => team.roleId === id && team.partnerId !== partnerId))
    && new Set(roleIds).size === roleIds.length;
}
