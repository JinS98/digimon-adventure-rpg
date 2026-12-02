import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CodexPanel } from './CodexPanel';
import { defaultProgress } from '../domain/progressData';

it('starts closed with an accessible toggle', () => {
  const html = renderToStaticMarkup(<CodexPanel progress={defaultProgress()} />);
  expect(html).toContain('aria-expanded="false"');
  expect(html).toContain('도감 열기');
});
