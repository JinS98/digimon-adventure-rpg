export type StoryMoveResult = 'moving' | 'arrived' | 'blocked';

export function advanceStoryActorMovement(actor: { x: number; y: number },
  target: { x: number; y: number }, delta: number,
  canOccupy: (x: number, y: number) => boolean, speed = 60): StoryMoveResult {
  if (![actor.x, actor.y, target.x, target.y, speed, delta].every(Number.isFinite)
    || speed <= 0) return 'blocked';
  const dx = target.x - actor.x;
  const dy = target.y - actor.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 0.5) return 'arrived';
  const travel = Math.min(distance, speed * Math.min(Math.max(delta, 0), 50) / 1000);
  const nextX = actor.x + dx / distance * travel;
  const nextY = actor.y + dy / distance * travel;
  if (!canOccupy(nextX, nextY)) return 'blocked';
  actor.x = nextX;
  actor.y = nextY;
  return travel >= distance ? 'arrived' : 'moving';
}
