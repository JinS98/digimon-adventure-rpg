import type { RoleId } from '../domain/dialogue';
import type { ExpressionId } from './dialogues';

export const childNpcArt = {
  frameWidth: 48,
  frameHeight: 64,
  footPivot: { x: 24, y: 58 },
} as const;

export function childNpcSprite(roleId: RoleId): { key: string; path: string } {
  return { key: `adventure-npc-${roleId}`,
    path: `assets/sprites/adventure-npc-${roleId}-views-v1.png` };
}

export function childPortraitPath(roleId: RoleId, expression: ExpressionId = 'neutral'): string {
  const suffix = expression === 'neutral' ? '' : `-${expression}`;
  return `/assets/portraits/adventure-${roleId}${suffix}-v1.png`;
}
