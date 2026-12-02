export type CompanionDodgeState = { x: number; y: number; cooldownMs: number };
export type ThreatPoint = { x: number; y: number };

export function advanceCompanionDodge(state: CompanionDodgeState,
  threats: readonly ThreatPoint[], delta: number,
  canOccupy: (x: number, y: number) => boolean): boolean {
  const elapsed = Number.isFinite(delta) ? Math.min(Math.max(delta, 0), 50) : 0;
  state.cooldownMs = Math.max(0, state.cooldownMs - elapsed);
  if (state.cooldownMs > 0 || !Number.isFinite(state.x) || !Number.isFinite(state.y)) return false;
  const nearest = threats.filter((threat) => Number.isFinite(threat.x) && Number.isFinite(threat.y))
    .map((threat) => ({ threat, distance: Math.hypot(state.x - threat.x, state.y - threat.y) }))
    .sort((a, b) => a.distance - b.distance)[0];
  if (!nearest || nearest.distance > 48) return false;
  const dx = nearest.distance ? (state.x - nearest.threat.x) / nearest.distance : 1;
  const dy = nearest.distance ? (state.y - nearest.threat.y) / nearest.distance : 0;
  for (const direction of [{ x: dx, y: dy }, { x: -dy, y: dx }, { x: dy, y: -dx }]) {
    const x = state.x + direction.x * 24;
    const y = state.y + direction.y * 24;
    if (!canOccupy(x, y)) continue;
    state.x = x;
    state.y = y;
    state.cooldownMs = 900;
    return true;
  }
  return false;
}
