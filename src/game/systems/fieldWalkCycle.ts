import { partnerSpriteDirections, type PartnerSpriteDirection } from '../../data/partnerSprites';

export type FieldWalkState = { direction: PartnerSpriteDirection; elapsedMs: number };

export function fieldWalkFrame(direction: PartnerSpriteDirection, step: number): number {
  return partnerSpriteDirections.indexOf(direction) * 4 + step;
}

export function advanceFieldWalk(state: FieldWalkState, dx: number, dy: number, delta: number): number {
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || Math.hypot(dx, dy) < 0.05) {
    state.elapsedMs = 0;
    return fieldWalkFrame(state.direction, 0);
  }
  state.direction = Math.abs(dx) > Math.abs(dy)
    ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up';
  state.elapsedMs = (state.elapsedMs + Math.min(Math.max(delta, 0), 50)) % 330;
  return fieldWalkFrame(state.direction, 1 + Math.floor(state.elapsedMs / 110));
}
