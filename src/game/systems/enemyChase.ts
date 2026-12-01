export function moveEnemyToward(
  enemy: { x: number; y: number }, player: { x: number; y: number }, delta: number,
  canOccupy: (x: number, y: number) => boolean,
  speed = 30, stopDistance = 40,
): void {
  const x = player.x - enemy.x;
  const y = player.y - enemy.y;
  const distance = Math.hypot(x, y);
  if (!Number.isFinite(distance) || distance <= stopDistance) return;
  const travel = Math.min(distance - stopDistance, speed * Math.min(Math.max(delta, 0), 50) / 1000);
  const nextX = enemy.x + x / distance * travel;
  const nextY = enemy.y + y / distance * travel;
  if (canOccupy(nextX, enemy.y)) enemy.x = nextX;
  if (canOccupy(enemy.x, nextY)) enemy.y = nextY;
}
