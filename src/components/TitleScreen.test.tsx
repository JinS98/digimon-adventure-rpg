import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { TitleScreen } from './TitleScreen';

it('offers separate new and continue actions in the title region', () => {
  const html = renderToStaticMarkup(<TitleScreen onNewGame={() => {}} onContinue={() => {}} />);
  expect(html).toContain('aria-label="타이틀 화면"');
  expect(html).toContain('Digital Adventure RPG');
  expect(html).toContain('새 게임');
  expect(html).toContain('이어하기');
});
