export const sampleArena = {
  id: 'sample-arena', width: 640, height: 360,
  obstacles: [
    { id: 'north-pillar', x: 300, y: 76, width: 40, height: 56 },
    { id: 'south-pillar', x: 300, y: 228, width: 40, height: 56 },
  ],
} as const;

export function isArenaPositionWalkable(x: number, y: number, radius = 10): boolean {
  if (!Number.isFinite(x) || !Number.isFinite(y) || radius < 0
    || x - radius < 0 || y - radius < 0
    || x + radius > sampleArena.width || y + radius > sampleArena.height) return false;
  return sampleArena.obstacles.every((obstacle) =>
    x + radius <= obstacle.x || x - radius >= obstacle.x + obstacle.width
    || y + radius <= obstacle.y || y - radius >= obstacle.y + obstacle.height);
}
