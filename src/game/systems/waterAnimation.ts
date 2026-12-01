export type WaterAnimationState = { elapsed: number; frame: 2 | 3 };

export function advanceWaterAnimation(state: WaterAnimationState, delta: number): boolean {
  state.elapsed += Math.min(Math.max(delta, 0), 1000);
  if (state.elapsed < 300) return false;
  const switches = Math.floor(state.elapsed / 300);
  state.elapsed %= 300;
  if (switches % 2 === 0) return false;
  state.frame = state.frame === 2 ? 3 : 2;
  return true;
}
