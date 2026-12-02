import type { CompanionRoleId } from '../data/companionTeams';

export type CompanionHealthView = { roleId: CompanionRoleId; current: number; max: number;
  level: number; formId: string; affinity: number };

export function CompanionHealthHud({ members }: { members: readonly CompanionHealthView[] }) {
  if (!members.length) return null;
  return <section aria-label="동료 체력">
    <h2>동료 체력</h2>
    {members.map((member) => <div key={member.roleId}>
      <span>{member.roleId} ({member.formId}) Lv{member.level} {member.current}/{member.max} · 친밀도 {member.affinity}
        {member.current === 0 ? ' · 전투불능' : ''}</span>{' '}
      <progress value={member.current} max={member.max} aria-label={`${member.roleId} 체력`} />
    </div>)}
  </section>;
}
