export type WaterAnimationState = { elapsed: number; frame: 2 | 3 | 4 | 5 };

export function advanceWaterAnimation(state: WaterAnimationState, delta: number): boolean {
  state.elapsed += Math.min(Math.max(delta, 0), 1000);
  if (state.elapsed < 300) return false;
  const switches = Math.floor(state.elapsed / 300);
  state.elapsed %= 300;
  if (switches % 4 === 0) return false;
  state.frame = (2 + (state.frame - 2 + switches) % 4) as WaterAnimationState['frame'];
  return true;
}
