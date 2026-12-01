import { roleTeams, type PartnerId } from './characterResolver';
import { evolutions } from '../data/evolutions';

export type EvolutionProfile = { partnerId: PartnerId; roleId: string; crestId: string };
export type EvolutionSubject = 'player' | 'npc';

export function evaluateEvolution(
  evolutionId: keyof typeof evolutions, profile: EvolutionProfile,
  targetLevel: number, flags: ReadonlySet<string>,
): { eligible: boolean; subject: EvolutionSubject } {
  const evolution = evolutions[evolutionId];
  if (!evolution) throw new Error('Unknown evolution ID');
  const playerTeam = roleTeams.find((team) => team.partnerId === profile.partnerId);
  if (!playerTeam || playerTeam.roleId !== profile.roleId || profile.crestId !== profile.roleId) {
    throw new Error('Invalid profile role or crest');
  }
  const subject = profile.partnerId === evolution.fromId ? 'player' : 'npc';
  const targetRole = subject === 'player' ? profile.roleId
    : roleTeams.find((team) => team.partnerId === evolution.fromId)?.roleId;
  return { subject, eligible: Number.isInteger(targetLevel) && targetLevel >= evolution.minLevel
    && targetRole === evolution.roleId && evolution.crestId === targetRole
    && evolution.requiredFlags.every((flag) => flags.has(flag)) };
}
