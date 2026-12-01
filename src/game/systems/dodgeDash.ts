export function dashPlayer(
  player: { x: number; y: number }, direction: { x: number; y: number },
  canOccupy: (x: number, y: number) => boolean,
  distance = 64,
): void {
  const length = Math.hypot(direction.x, direction.y);
  if (!Number.isFinite(length) || length === 0 || distance <= 0) return;
  const steps = Math.ceil(distance / 4);
  for (let step = 0; step < steps; step += 1) {
    const travel = Math.min(4, distance - step * 4);
    const x = player.x + direction.x / length * travel;
    const y = player.y + direction.y / length * travel;
    if (!canOccupy(x, y)) break;
    player.x = x;
    player.y = y;
  }
}
