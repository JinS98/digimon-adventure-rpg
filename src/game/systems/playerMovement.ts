import type { MovementInput } from './movementInput';

export type PlayerPosition = { x: number; y: number };

export function movePlayer(
  player: PlayerPosition,
  input: MovementInput,
  delta: number,
  canOccupy: (x: number, y: number) => boolean,
  worldSize: { width: number; height: number },
): { x: number; y: number } {
  const horizontal = Number(input.isDown('moveRight')) - Number(input.isDown('moveLeft'));
  const vertical = Number(input.isDown('moveDown')) - Number(input.isDown('moveUp'));
  const length = Math.hypot(horizontal, vertical);
  if (!length) return { x: 0, y: 0 };

  const distance = 130 * Math.min(Math.max(delta, 0), 50) / 1000;
  const nextX = Math.min(Math.max(player.x + horizontal / length * distance, 12), worldSize.width - 12);
  const nextY = Math.min(Math.max(player.y + vertical / length * distance, 14), worldSize.height - 14);
  const previousX = player.x;
  const previousY = player.y;
  if (canOccupy(nextX, player.y)) player.x = nextX;
  if (canOccupy(player.x, nextY)) player.y = nextY;
  return { x: player.x - previousX, y: player.y - previousY };
}
