import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { PausePanel } from './PausePanel';
import { matchesKeyboardKey } from '../domain/keyboardCode';

it('matches configured pause keys and labels the paused overlay', () => {
  expect(matchesKeyboardKey('Escape', 'ESC')).toBe(true);
  expect(matchesKeyboardKey('KeyP', 'P')).toBe(true);
  expect(matchesKeyboardKey('KeyQ', 'P')).toBe(false);
  expect(matchesKeyboardKey('Digit1', 'ONE')).toBe(true);
  const html = renderToStaticMarkup(<PausePanel paused disabled={false} pauseKey="ESC" onToggle={() => {}} />);
  expect(html).toContain('aria-modal="true"');
  expect(html).toContain('게임 재개');
});
