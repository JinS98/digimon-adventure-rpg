export type Skill = {
  id: string;
  type: 'melee' | 'projectile';
  damage: number;
  cooldownMs: number;
  range: number;
  castMs: number;
  hitShape: 'cone' | 'circle';
  projectileSpeed: number;
  effectId: string;
};

export function loadSkillCatalog(value: unknown, knownEffectIds: ReadonlySet<string>): ReadonlyMap<string, Skill> {
  if (!Array.isArray(value)) throw new Error('Skill catalog must be an array');
  const skills = new Map<string, Skill>();
  for (const entry of value) {
    if (typeof entry !== 'object' || entry === null) throw new Error('Invalid skill entry');
    const skill = entry as Partial<Skill>;
    if (typeof skill.id !== 'string' || !skill.id.trim() || skills.has(skill.id)
      || (skill.type !== 'melee' && skill.type !== 'projectile')
      || typeof skill.damage !== 'number' || !Number.isFinite(skill.damage) || skill.damage <= 0
      || typeof skill.cooldownMs !== 'number' || !Number.isFinite(skill.cooldownMs) || skill.cooldownMs < 0
      || typeof skill.range !== 'number' || !Number.isFinite(skill.range) || skill.range <= 0
      || typeof skill.castMs !== 'number' || !Number.isFinite(skill.castMs) || skill.castMs < 0
      || (skill.hitShape !== 'cone' && skill.hitShape !== 'circle')
      || typeof skill.projectileSpeed !== 'number' || !Number.isFinite(skill.projectileSpeed)
      || (skill.type === 'projectile' && skill.projectileSpeed <= 0)
      || typeof skill.effectId !== 'string' || !knownEffectIds.has(skill.effectId)) throw new Error('Invalid or duplicate skill');
    skills.set(skill.id, Object.freeze({ ...skill } as Skill));
  }
  return skills;
}
