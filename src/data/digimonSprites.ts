import { partnerSpriteFrame, partnerSpriteSheets } from './partnerSprites';

const small = (id: string) => ({ key: `digimon-${id}-fan`, path: `assets/sprites/${id}-fan-views.png`,
  frameWidth: 64, frameHeight: 64, footPivot: { x: 32, y: 59 } });
const large = (id: string) => ({ key: `digimon-${id}-fan`, path: `assets/sprites/${id}-fan-views.png`,
  frameWidth: 160, frameHeight: 160, footPivot: { x: 80, y: 155 } });

export const digimonSpriteSheets = {
  ...partnerSpriteSheets,
  gabumon: small('gabumon'), piyomon: small('piyomon'), tentomon: small('tentomon'),
  palmon: small('palmon'), gomamon: small('gomamon'), patamon: small('patamon'),
  gatomon: small('gatomon'), roamer: small('roamer'), guardian: large('guardian'),
  garurumon: large('garurumon'),
} as const;

export type DigimonSpriteId = keyof typeof digimonSpriteSheets;
export const digimonSpriteFrame = partnerSpriteFrame;

// The source GIFs provide still poses, with incomplete directional coverage.
export const digimonSpriteCoverage = {
  gabumon: 'front and back; side reused', piyomon: 'front and side; back side reused',
  tentomon: 'front and back; side reused', palmon: 'front and back; side reused',
  gomamon: 'front and side; back side reused', patamon: 'front, back and side',
  gatomon: 'front only', roamer: 'Gazimon side only', guardian: 'Kuwagamon three-quarter only',
  garurumon: 'three-quarter only',
} as const;
