import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { DifficultySelect } from './DifficultySelect';

it('renders every difficulty with one selected radio and a saved-setting explanation', () => {
  const html = renderToStaticMarkup(<DifficultySelect value="hard" onChange={() => {}} />);
  expect(html.match(/type="radio"/g)).toHaveLength(3);
  expect(html.match(/checked=""/g)).toHaveLength(1);
  expect(html).toMatch(/<input[^>]*checked=""[^>]*value="hard"/);
  expect(html).toContain('다음 전투부터 적용');
});
