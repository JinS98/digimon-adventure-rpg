export type TrailPoint = { x: number; y: number };

export function followFieldTrail(trail: TrailPoint[], leader: TrailPoint, gap: number): TrailPoint {
  if (!Number.isFinite(leader.x) || !Number.isFinite(leader.y)
    || !Number.isFinite(gap) || gap < 0) return trail[0] ?? { ...leader };
  const last = trail.at(-1);
  if (!last || Math.hypot(last.x - leader.x, last.y - leader.y) > 0.25) {
    trail.push({ x: leader.x, y: leader.y });
  }
  let remaining = gap;
  let keepFrom = 0;
  let target = trail[0];
  for (let i = trail.length - 1; i > 0; i--) {
    const newer = trail[i];
    const older = trail[i - 1];
    const length = Math.hypot(newer.x - older.x, newer.y - older.y);
    if (length >= remaining && length > 0) {
      const ratio = remaining / length;
      target = { x: newer.x + (older.x - newer.x) * ratio,
        y: newer.y + (older.y - newer.y) * ratio };
      keepFrom = Math.max(0, i - 2);
      break;
    }
    remaining -= length;
  }
  if (keepFrom > 0) trail.splice(0, keepFrom);
  return target;
}
