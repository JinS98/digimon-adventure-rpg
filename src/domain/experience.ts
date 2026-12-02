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

export function experienceProgress(experience: number): {
  level: number; nextLevel: number | null; remaining: number; percent: number;
} {
  const level = levelForExperience(experience);
  if (level === MAX_LEVEL) return { level, nextLevel: null, remaining: 0, percent: 100 };
  const start = experienceForLevel(level);
  const next = experienceForLevel(level + 1);
  return { level, nextLevel: level + 1, remaining: next - experience,
    percent: Math.min(100, Math.floor((experience - start) / (next - start) * 100)) };
}
