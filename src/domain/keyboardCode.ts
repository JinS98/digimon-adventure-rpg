import type { KeyboardKey } from './inputActions';

const digitNames = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];

export function matchesKeyboardKey(code: string, key: KeyboardKey): boolean {
  if (key === 'ESC') return code === 'Escape';
  if (key === 'SPACE') return code === 'Space';
  if (key === 'SHIFT') return code === 'ShiftLeft' || code === 'ShiftRight';
  if (['UP', 'DOWN', 'LEFT', 'RIGHT'].includes(key)) return code === `Arrow${key[0]}${key.slice(1).toLowerCase()}`;
  if (key.length === 1) return code === `Key${key}`;
  const digit = digitNames.indexOf(key);
  return digit >= 0 && code === `Digit${digit}`;
}
