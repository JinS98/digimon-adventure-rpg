import { roleTeams } from '../domain/characterResolver';

export type CompanionRoleId = typeof roleTeams[number]['roleId'];
export type CompanionStyle = 'melee' | 'ranged' | 'support';
export type CompanionContactFlag = `companion-met:${CompanionRoleId}`;

const styles = {
  courage: 'melee', friendship: 'melee', love: 'ranged', knowledge: 'ranged',
  purity: 'support', sincerity: 'support', hope: 'support', light: 'melee',
} as const satisfies Record<CompanionRoleId, CompanionStyle>;
const maxHpByStyle: Record<CompanionStyle, number> = { melee: 60, ranged: 50, support: 45 };

// Keep character/partner pairs in roleTeams; combat behavior is keyed by that stable role ID.
export const companionTeams = roleTeams.map((team) => ({ ...team, style: styles[team.roleId],
  maxHp: maxHpByStyle[styles[team.roleId]],
  contactFlag: `companion-met:${team.roleId}` as CompanionContactFlag }));
