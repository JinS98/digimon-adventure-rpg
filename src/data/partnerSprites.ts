export const partnerSpriteDirections = ['down', 'up', 'left', 'right'] as const;
export type PartnerSpriteDirection = typeof partnerSpriteDirections[number];

export const partnerSpriteSheets = {
  agumon: {
    key: 'partner-agumon-adventure', path: 'assets/sprites/agumon-adventure-views-v2.png',
    frameWidth: 64, frameHeight: 64, footPivot: { x: 32, y: 59 },
    collision: { width: 24, height: 28 },
    viewCoverage: { down: 'front', up: 'back', left: 'left-side', right: 'right-side' },
  },
  greymon: {
    key: 'partner-greymon-adventure', path: 'assets/sprites/greymon-adventure-views-v1.png',
    frameWidth: 96, frameHeight: 96, footPivot: { x: 48, y: 91 },
    collision: { width: 24, height: 28 },
    viewCoverage: { down: 'front', up: 'back', left: 'left-profile', right: 'right-profile' },
  },
} as const;

export type PartnerSpriteForm = keyof typeof partnerSpriteSheets;

export function partnerSpriteFrame(direction: PartnerSpriteDirection): number {
  return partnerSpriteDirections.indexOf(direction);
}
