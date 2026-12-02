export const difficultyProfiles = {
 easy: {label:'어드벤처 (쉬움)', enemyHp:0.8, enemyAttack:0.7, exp:1.3, healing:1.5},
 normal: {label:'선택받은 아이 (보통)', enemyHp:1, enemyAttack:1, exp:1, healing:1},
 hard: {label:'디지털 마스터 (어려움)', enemyHp:1.4, enemyAttack:1.5, exp:1, healing:0.75},
} as const;
export type Difficulty = keyof typeof difficultyProfiles;

export function isDifficulty(value: string): value is Difficulty {
  return Object.hasOwn(difficultyProfiles, value);
}

export function experienceForDifficulty(baseExperience: number, difficulty: Difficulty): number {
  if (!Number.isSafeInteger(baseExperience) || baseExperience < 0 || !isDifficulty(difficulty)) {
    throw new Error('Invalid difficulty reward');
  }
  return Math.round(baseExperience * difficultyProfiles[difficulty].exp);
}
