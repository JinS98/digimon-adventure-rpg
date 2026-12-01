export type EncounterTarget = { id: string; x: number; y: number };

export function findEncounter(
  player: { x: number; y: number },
  monsters: readonly EncounterTarget[],
  cooldowns: Map<string, number>,
  delta: number,
): string | null {
  const elapsed = Math.max(delta, 0);
  for (const [id, remaining] of cooldowns) {
    if (remaining <= elapsed) cooldowns.delete(id);
    else cooldowns.set(id, remaining - elapsed);
  }
  const touching = monsters.find((monster) => !cooldowns.has(monster.id)
    && Math.hypot(monster.x - player.x, monster.y - player.y) <= 26);
  if (!touching) return null;
  cooldowns.set(touching.id, 1500);
  return touching.id;
}
