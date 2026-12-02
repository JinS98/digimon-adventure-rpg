export type FieldPoint = { x: number; y: number };

export function advanceFieldCompanion(follower: FieldPoint, target: FieldPoint, delta: number,
  canOccupy: (x: number, y: number) => boolean): boolean {
  const dx = target.x - follower.x;
  const dy = target.y - follower.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= 28 || !Number.isFinite(delta) || delta <= 0) return false;
  const step = Math.min(distance - 28, 115 * Math.min(delta, 50) / 1000);
  const x = follower.x + dx / distance * step;
  const y = follower.y + dy / distance * step;
  if (!canOccupy(x, y)) return false;
  follower.x = x;
  follower.y = y;
  return true;
}
