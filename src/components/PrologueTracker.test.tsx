import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { defaultProgress } from '../domain/progressData';
import { PrologueTracker } from './PrologueTracker';
import { createDefaultBindings } from '../domain/keyBindings';

it('shows the next camp objective and the distinct light route objective', () => {
  const bindings = createDefaultBindings();
  const camp = renderToStaticMarkup(<PrologueTracker progress={defaultProgress('agumon')} bindings={bindings} />);
  expect(camp).toContain('대화창에서');
  expect(camp).toContain('<strong>다음</strong>');
  expect(camp).toContain('조사/대화 T');
  const afterSnow = defaultProgress('agumon');
  afterSnow.flags.push('camp-snow-seen');
  const aurora = renderToStaticMarkup(<PrologueTracker progress={afterSnow} bindings={bindings} />);
  expect(aurora).toContain('화면 위쪽의');
  expect(aurora).toContain('<kbd>T</kbd>');
  const home = renderToStaticMarkup(<PrologueTracker progress={defaultProgress('gatomon')} bindings={bindings} />);
  expect(home).toContain('집에서 본 빛');
  expect(home).toContain('대화창에서');
});
