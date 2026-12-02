export type TargetPoint = { id: string; x: number; y: number; hp: number };

export function selectCompanionTarget(origin: { x: number; y: number },
  targets: readonly TargetPoint[]): TargetPoint | null {
  if (!Number.isFinite(origin.x) || !Number.isFinite(origin.y)) return null;
  const alive = targets.filter((target) => target.id.trim() && Number.isFinite(target.x)
    && Number.isFinite(target.y) && Number.isFinite(target.hp) && target.hp > 0);
  alive.sort((a, b) => Math.hypot(a.x - origin.x, a.y - origin.y)
    - Math.hypot(b.x - origin.x, b.y - origin.y) || a.id.localeCompare(b.id));
  return alive[0] ?? null;
}
