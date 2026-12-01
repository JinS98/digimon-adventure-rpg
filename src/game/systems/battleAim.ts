export type AimDirection = { x: number; y: number };

export function calculateAimDirection(
  origin: { x: number; y: number }, target: { x: number; y: number },
): AimDirection | null {
  if (![origin.x, origin.y, target.x, target.y].every(Number.isFinite)) return null;
  const x = target.x - origin.x;
  const y = target.y - origin.y;
  const distance = Math.hypot(x, y);
  if (!distance) return null;
  return { x: x / distance, y: y / distance };
}
