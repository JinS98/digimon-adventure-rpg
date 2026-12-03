export const explorerAnimation = {
  key: 'explorer-adventure',
  path: 'assets/sprites/explorer-adventure-views.png',
  frameWidth: 64,
  frameHeight: 64,
  footPivot: { x: 32, y: 58 },
  walkFramesPerDirection: 3,
  directionOrder: ['down', 'up', 'left', 'right'],
} as const;

export type ExplorerDirection = typeof explorerAnimation.directionOrder[number];

export function explorerIdleFrame(direction: ExplorerDirection): number {
  return explorerAnimation.directionOrder.indexOf(direction) * 4;
}

export function explorerWalkFrames(direction: ExplorerDirection): { start: number; end: number } {
  const start = explorerIdleFrame(direction) + 1;
  return { start, end: start + explorerAnimation.walkFramesPerDirection - 1 };
}
