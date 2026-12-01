// These IDs are a temporary field prototype contract until the profile data Day.
export const roleTeams = [
  { roleId: 'courage', characterId: 'taichi', partnerId: 'agumon' },
  { roleId: 'friendship', characterId: 'yamato', partnerId: 'gabumon' },
  { roleId: 'love', characterId: 'sora', partnerId: 'piyomon' },
  { roleId: 'knowledge', characterId: 'koushiro', partnerId: 'tentomon' },
  { roleId: 'purity', characterId: 'mimi', partnerId: 'palmon' },
  { roleId: 'sincerity', characterId: 'jou', partnerId: 'gomamon' },
  { roleId: 'hope', characterId: 'takeru', partnerId: 'patamon' },
  { roleId: 'light', characterId: 'hikari', partnerId: 'gatomon' },
] as const;

export type PartnerId = typeof roleTeams[number]['partnerId'];

export function resolveActiveTeams(partnerId: PartnerId, joinedRoleIds: ReadonlySet<string>) {
  const playerTeam = roleTeams.find((team) => team.partnerId === partnerId);
  if (!playerTeam) throw new Error(`Unknown partner ID: ${partnerId}`);
  return {
    playerTeam,
    npcTeams: roleTeams.filter((team) => team.roleId !== playerTeam.roleId && joinedRoleIds.has(team.roleId)),
  };
}
