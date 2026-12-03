export const checkpoints = {
  'camp-start': { id: 'camp-start', mapId: 'summer-camp', x: 400, y: 368 },
  'field-camp': { id: 'field-camp', mapId: 'sample-field', x: 320, y: 180 },
  'grove-entry': { id: 'grove-entry', mapId: 'sample-grove', x: 160, y: 180 },
} as const;

export type CheckpointId = keyof typeof checkpoints;
export const checkpointByMap = {
  'summer-camp': 'camp-start',
  'sample-field': 'field-camp',
  'sample-grove': 'grove-entry',
} as const satisfies Record<typeof checkpoints[CheckpointId]['mapId'], CheckpointId>;
