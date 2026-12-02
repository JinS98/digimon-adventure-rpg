import { expect, it } from 'vitest';
import { dialogueCharacters, visibleDialogueText } from './dialogueTyping';

it('reveals Korean text and an emoji without splitting a surrogate pair', () => {
  const characters = dialogueCharacters('안녕🙂!');
  expect(characters).toHaveLength(4);
  expect(visibleDialogueText(characters, 3)).toBe('안녕🙂');
  expect(visibleDialogueText(characters, 99)).toBe('안녕🙂!');
  expect(() => visibleDialogueText(characters, -1)).toThrow();
});
