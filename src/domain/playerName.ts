export const MAX_PLAYER_NAME_LENGTH = 12;

export function normalizePlayerName(input: string): string | null {
  const name = input.trim().replace(/\s+/gu, ' ');
  if (!name || Array.from(name).length > MAX_PLAYER_NAME_LENGTH
    || !/^[가-힣ㄱ-ㅎㅏ-ㅣA-Za-z]+(?: [가-힣ㄱ-ㅎㅏ-ㅣA-Za-z]+)*$/u.test(name)) return null;
  return name;
}
