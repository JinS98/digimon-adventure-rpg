import type { Skill } from './skillCatalog';

export type SkillTimingState = {
  cooldowns: Map<string, number>;
  casting: { skillId: string; remainingMs: number } | null;
};

export function beginSkillCast(state: SkillTimingState, skill: Skill): boolean {
  if (state.casting || (state.cooldowns.get(skill.id) ?? 0) > 0) return false;
  state.casting = { skillId: skill.id, remainingMs: skill.castMs };
  state.cooldowns.set(skill.id, skill.cooldownMs);
  return true;
}

export function advanceSkillTiming(state: SkillTimingState, delta: number): string | null {
  const elapsed = Math.max(delta, 0);
  for (const [id, remaining] of state.cooldowns) {
    if (remaining <= elapsed) state.cooldowns.delete(id);
    else state.cooldowns.set(id, remaining - elapsed);
  }
  if (!state.casting) return null;
  state.casting.remainingMs -= elapsed;
  if (state.casting.remainingMs > 0) return null;
  const finished = state.casting.skillId;
  state.casting = null;
  return finished;
}
