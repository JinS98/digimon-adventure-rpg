export function dialogueCharacters(text: string): string[] {
  return Array.from(text);
}

export function visibleDialogueText(characters: readonly string[], count: number): string {
  if (!Number.isInteger(count) || count < 0) throw new Error('Invalid dialogue reveal count');
  return characters.slice(0, count).join('');
}
