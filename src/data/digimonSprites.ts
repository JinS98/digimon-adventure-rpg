import { partnerSpriteFrame, partnerSpriteSheets } from './partnerSprites';

const small = (id: string) => ({ key: `digimon-${id}-fan`, path: `assets/sprites/${id}-fan-views.png`,
  frameWidth: 64, frameHeight: 64, footPivot: { x: 32, y: 59 } });
const large = (id: string) => ({ key: `digimon-${id}-fan`, path: `assets/sprites/${id}-fan-views.png`,
  frameWidth: 160, frameHeight: 160, footPivot: { x: 80, y: 155 } });
const projectSmall = (id: string) => ({ key: `digimon-${id}-project`, path: `assets/sprites/${id}-views-v2.png`,
  frameWidth: 64, frameHeight: 64, footPivot: { x: 32, y: 59 } });
const projectLarge = (id: string) => ({ key: `digimon-${id}-project`, path: `assets/sprites/${id}-views-v2.png`,
  frameWidth: 160, frameHeight: 160, footPivot: { x: 80, y: 155 } });

export const digimonSpriteSheets = {
  ...partnerSpriteSheets,
  gabumon: projectSmall('gabumon'), piyomon: small('piyomon'), tentomon: small('tentomon'),
  palmon: small('palmon'), gomamon: small('gomamon'), patamon: small('patamon'),
  gatomon: small('gatomon'), roamer: projectSmall('gazimon'), guardian: projectLarge('kuwagamon'),
  garurumon: large('garurumon'),
} as const;

export type DigimonSpriteId = keyof typeof digimonSpriteSheets;
export const digimonSpriteFrame = partnerSpriteFrame;

const fieldWalkSheet = (id: string) => ({ key: `field-walk-${id}`,
  path: `assets/sprites/${id}-field-walk-v1.png`, frameWidth: 64, frameHeight: 64 });
export const fieldWalkSpriteSheets = {
  agumon: fieldWalkSheet('agumon'),
  gabumon: { key: 'field-walk-gabumon', path: 'assets/sprites/gabumon-field-walk-v2.png',
    frameWidth: 64, frameHeight: 64 },
  piyomon: fieldWalkSheet('piyomon'), tentomon: fieldWalkSheet('tentomon'),
  palmon: fieldWalkSheet('palmon'), gomamon: fieldWalkSheet('gomamon'),
  patamon: fieldWalkSheet('patamon'), gatomon: fieldWalkSheet('gatomon'),
  greymon: { key: 'field-walk-greymon', path: 'assets/sprites/greymon-field-walk-v1.png',
    frameWidth: 96, frameHeight: 96 },
  roamer: { key: 'field-walk-gazimon-v2', path: 'assets/sprites/gazimon-field-walk-v2.png',
    frameWidth: 64, frameHeight: 64 },
} as const;

// Field sprites are read next to a 48x64 human sprite; keep Rookie forms at child height.
export const fieldDigimonScale: Record<DigimonSpriteId, number> = {
  agumon: 0.72, gabumon: 0.72, piyomon: 0.72, tentomon: 0.72,
  palmon: 0.72, gomamon: 0.72, patamon: 0.72, gatomon: 0.72,
  roamer: 0.72, greymon: 0.9, guardian: 0.84, garurumon: 0.84,
};

export const battleDigimonScale: Record<DigimonSpriteId, number> = {
  agumon: 0.82, gabumon: 0.82, piyomon: 0.82, tentomon: 0.82,
  palmon: 0.82, gomamon: 0.82, patamon: 0.82, gatomon: 0.82,
  roamer: 0.82, greymon: 0.82, guardian: 0.84, garurumon: 0.84,
};

// The source GIFs provide still poses, with incomplete directional coverage.
export const digimonSpriteCoverage = {
  gabumon: 'project-authored front, back, left, and right views', piyomon: 'front and side; back side reused',
  tentomon: 'front and back; side reused', palmon: 'front and back; side reused',
  gomamon: 'front and side; back side reused', patamon: 'front, back and side',
  gatomon: 'front only', roamer: 'project-authored front, back, left, and right views',
  guardian: 'project-authored front, back, left, and right views',
  garurumon: 'three-quarter only',
} as const;
