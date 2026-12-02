import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { DifficultySelect } from './DifficultySelect';

it('renders every difficulty with one selected radio and a saved-setting explanation', () => {
  const html = renderToStaticMarkup(<DifficultySelect value="hard" onChange={() => {}} />);
  expect(html.match(/type="radio"/g)).toHaveLength(3);
  expect(html.match(/checked=""/g)).toHaveLength(1);
  expect(html).toMatch(/<input[^>]*checked=""[^>]*value="hard"/);
  expect(html).toContain('다음 전투부터 적용');
  const locked = renderToStaticMarkup(<DifficultySelect value="hard" disabled onChange={() => {}} />);
  expect(locked.match(/disabled=""/g)).toHaveLength(3);
  expect(locked).toContain('전투 중에는 난이도를 변경할 수 없습니다.');
});
