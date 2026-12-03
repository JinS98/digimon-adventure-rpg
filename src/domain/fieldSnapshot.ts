export type FieldSnapshot = {
  schemaVersion: 1;
  mapId: 'sample-field' | 'sample-grove' | 'summer-camp';
  position: { x: number; y: number };
  facing: 'down' | 'up' | 'left' | 'right';
  monsterPositions: Record<string, number>;
  encounterCooldowns: Record<string, number>;
};

export function createFieldSnapshot(
  mapId: FieldSnapshot['mapId'],
  position: FieldSnapshot['position'],
  facing: FieldSnapshot['facing'],
  monsterPositions: ReadonlyMap<string, number>,
  encounterCooldowns: ReadonlyMap<string, number>,
): FieldSnapshot {
  return {
    schemaVersion: 1,
    mapId,
    position: { x: position.x, y: position.y },
    facing,
    monsterPositions: Object.fromEntries(monsterPositions),
    encounterCooldowns: Object.fromEntries(encounterCooldowns),
  };
}

export function parseFieldSnapshot(value: unknown): FieldSnapshot | null {
  if (typeof value !== 'object' || value === null) return null;
  const candidate = value as Partial<FieldSnapshot>;
  const numbers = (record: unknown): record is Record<string, number> =>
    typeof record === 'object' && record !== null && !Array.isArray(record)
    && Object.entries(record).every(([id, number]) => id.length > 0 && typeof number === 'number' && Number.isFinite(number) && number >= 0);
  if (candidate.schemaVersion !== 1
    || (candidate.mapId !== 'sample-field' && candidate.mapId !== 'sample-grove'
      && candidate.mapId !== 'summer-camp')
    || !candidate.position || !Number.isFinite(candidate.position.x) || !Number.isFinite(candidate.position.y)
    || !['down', 'up', 'left', 'right'].includes(candidate.facing ?? '')
    || !numbers(candidate.monsterPositions) || !numbers(candidate.encounterCooldowns)) return null;
  return createFieldSnapshot(candidate.mapId, candidate.position, candidate.facing as FieldSnapshot['facing'],
    new Map(Object.entries(candidate.monsterPositions)), new Map(Object.entries(candidate.encounterCooldowns)));
}
