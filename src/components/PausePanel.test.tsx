import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { matchesPauseKey, PausePanel } from './PausePanel';

it('matches configured pause keys and labels the paused overlay', () => {
  expect(matchesPauseKey('Escape', 'ESC')).toBe(true);
  expect(matchesPauseKey('KeyP', 'P')).toBe(true);
  expect(matchesPauseKey('KeyQ', 'P')).toBe(false);
  expect(matchesPauseKey('Digit1', 'ONE')).toBe(true);
  const html = renderToStaticMarkup(<PausePanel paused disabled={false} pauseKey="ESC" onToggle={() => {}} />);
  expect(html).toContain('aria-modal="true"');
  expect(html).toContain('게임 재개');
});
