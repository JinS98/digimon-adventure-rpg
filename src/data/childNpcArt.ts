import type { RoleId } from '../domain/dialogue';

export const childNpcArt = {
  key: 'adventure-children-front',
  path: 'assets/sprites/adventure-children-front-v1.png',
  frameWidth: 48,
  frameHeight: 64,
  footPivot: { x: 24, y: 60 },
  frames: { courage: 0, friendship: 1, love: 2, knowledge: 3,
    purity: 4, sincerity: 5, hope: 6, light: 7 } satisfies Record<RoleId, number>,
} as const;

export function childPortraitPath(roleId: RoleId): string {
  return `/assets/portraits/adventure-${roleId}-v1.png`;
}
