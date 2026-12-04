export type FieldPoint = { x: number; y: number };

export function hasCompanionClearance(x: number, y: number,
  others: readonly FieldPoint[], minimumDistance = 18): boolean {
  return Number.isFinite(x) && Number.isFinite(y) && others.every((other) =>
    Math.hypot(x - other.x, y - other.y) >= minimumDistance);
}

export function advanceFieldCompanion(follower: FieldPoint, target: FieldPoint, delta: number,
  canOccupy: (x: number, y: number) => boolean, speed = 115, spacing = 28): boolean {
  const dx = target.x - follower.x;
  const dy = target.y - follower.y;
  const distance = Math.hypot(dx, dy);
  if (!Number.isFinite(distance) || distance <= spacing || !Number.isFinite(delta) || delta <= 0
    || !Number.isFinite(speed) || speed <= 0 || !Number.isFinite(spacing) || spacing < 0) return false;
  const step = Math.min(distance - spacing, speed * Math.min(delta, 50) / 1000);
  const x = follower.x + dx / distance * step;
  const y = follower.y + dy / distance * step;
  const candidates = Math.abs(dx) >= Math.abs(dy)
    ? [{ x, y }, { x, y: follower.y }, { x: follower.x, y }]
    : [{ x, y }, { x: follower.x, y }, { x, y: follower.y }];
  for (const candidate of candidates) {
    if (candidate.x === follower.x && candidate.y === follower.y) continue;
    if (!canOccupy(candidate.x, candidate.y)) continue;
    follower.x = candidate.x;
    follower.y = candidate.y;
    return true;
  }
  return false;
}
