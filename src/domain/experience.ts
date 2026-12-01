export const MAX_LEVEL = 60;

export function experienceForLevel(level: number): number {
  if (!Number.isInteger(level) || level < 1 || level > MAX_LEVEL) throw new Error('Invalid level');
  return 20 * (level - 1) ** 2;
}

export function levelForExperience(experience: number): number {
  if (!Number.isSafeInteger(experience) || experience < 0) throw new Error('Invalid experience');
  let level = 1;
  while (level < MAX_LEVEL && experience >= experienceForLevel(level + 1)) level += 1;
  return level;
}
