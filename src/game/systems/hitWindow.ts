export type HitWindow = { invulnerableMs: number };

export function advanceHitWindow(window: HitWindow, delta: number): void {
  window.invulnerableMs = Math.max(0, window.invulnerableMs - Math.max(delta, 0));
}

export function acceptHit(window: HitWindow, durationMs = 350): boolean {
  if (window.invulnerableMs > 0) return false;
  window.invulnerableMs = durationMs;
  return true;
}
