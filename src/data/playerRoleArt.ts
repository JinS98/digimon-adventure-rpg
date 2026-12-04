import type { RoleId } from '../domain/dialogue';

export function playerRoleSprite(roleId: RoleId): { key: string; path: string } {
  return {
    key: `adventure-player-${roleId}`,
    path: `assets/sprites/adventure-player-${roleId}-views-v1.png`,
  };
}
