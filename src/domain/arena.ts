export const sampleArena = {
  id: 'sample-arena', width: 640, height: 360,
  background: { key: 'forest-battle-arena', path: 'assets/backgrounds/forest-battle-arena-v2.png' },
  foreground: { key: 'forest-battle-foreground', path: 'assets/backgrounds/forest-battle-foreground-v2.png' },
  walkableBounds: { x: 48, y: 82, width: 544, height: 208 },
  playerSpawn: { x: 180, y: 180 },
  enemySpawn: { x: 460, y: 180 },
  companionSpawns: [{ x: 150, y: 230 }, { x: 150, y: 262 }],
  obstacles: [
    { id: 'north-pillar', x: 292, y: 68, width: 56, height: 60 },
    { id: 'south-pillar', x: 292, y: 218, width: 56, height: 58 },
  ],
} as const;

export const bossArena = {
  ...sampleArena,
  id: 'forest-boss-arena',
  background: { key: 'forest-boss-clearing', path: 'assets/backgrounds/forest-boss-clearing-v1.png' },
} as const;

export function isArenaPositionWalkable(x: number, y: number, radius = 10): boolean {
  const bounds = sampleArena.walkableBounds;
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(radius) || radius < 0
    || x - radius < bounds.x || y - radius < bounds.y
    || x + radius > bounds.x + bounds.width || y + radius > bounds.y + bounds.height) return false;
  return sampleArena.obstacles.every((obstacle) =>
    x + radius <= obstacle.x || x - radius >= obstacle.x + obstacle.width
    || y + radius <= obstacle.y || y - radius >= obstacle.y + obstacle.height);
}
