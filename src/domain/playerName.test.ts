import { expect, it } from 'vitest';
import { normalizePlayerName } from './playerName';

it('accepts Korean and English names and rejects blank, symbols and overlong input', () => {
  expect(normalizePlayerName('  한글  Hero  ')).toBe('한글 Hero');
  expect(normalizePlayerName('   ')).toBeNull();
  expect(normalizePlayerName('a'.repeat(13))).toBeNull();
  expect(normalizePlayerName('테이머1')).toBeNull();
  expect(normalizePlayerName('A_')).toBeNull();
});
