export const partnerSpriteDirections = ['down', 'up', 'left', 'right'] as const;
export type PartnerSpriteDirection = typeof partnerSpriteDirections[number];

export const partnerSpriteSheets = {
  agumon: {
    key: 'partner-agumon-fan', path: 'assets/sprites/agumon-fan-views.png',
    frameWidth: 64, frameHeight: 64, footPivot: { x: 32, y: 59 },
    collision: { width: 24, height: 28 },
    viewCoverage: { down: 'front', up: 'side-placeholder', left: 'mirrored-side', right: 'side' },
  },
  greymon: {
    key: 'partner-greymon-fan', path: 'assets/sprites/greymon-fan-views.png',
    frameWidth: 96, frameHeight: 96, footPivot: { x: 48, y: 91 },
    collision: { width: 24, height: 28 },
    viewCoverage: { down: 'three-quarter', up: 'side-placeholder', left: 'mirrored-side', right: 'side' },
  },
} as const;

export type PartnerSpriteForm = keyof typeof partnerSpriteSheets;

export function partnerSpriteFrame(direction: PartnerSpriteDirection): number {
  return partnerSpriteDirections.indexOf(direction);
}
