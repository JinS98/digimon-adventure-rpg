import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { TitleScreen } from './TitleScreen';

it('shows a start action with a named title region', () => {
  const html = renderToStaticMarkup(<TitleScreen onStart={() => {}} />);
  expect(html).toContain('aria-label="타이틀 화면"');
  expect(html).toContain('Digital Adventure RPG');
  expect(html).toContain('게임 시작');
});
