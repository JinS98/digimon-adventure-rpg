import type { FieldSnapshot } from '../domain/fieldSnapshot';

export const fieldBackgrounds = {
  'summer-camp': { key: 'summer-camp-background', path: 'assets/backgrounds/summer-camp-v2.png',
    x: 384, y: 256 },
  'sample-field': { key: 'first-field-background', path: 'assets/backgrounds/first-field-v2.png',
    x: 480, y: 320 },
  'sample-grove': { key: 'forest-background', path: 'assets/backgrounds/file-island-forest-v2.png',
    x: 768, y: 412 },
} as const satisfies Record<FieldSnapshot['mapId'], { key: string; path: string; x: number; y: number }>;
