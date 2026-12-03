import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { defaultProgress } from '../domain/progressData';
import { PrologueTracker } from './PrologueTracker';

it('shows the next camp objective and the distinct light route objective', () => {
  expect(renderToStaticMarkup(<PrologueTracker progress={defaultProgress('agumon')} />))
    .toContain('한여름의 눈을 보고 일행을 확인한다');
  expect(renderToStaticMarkup(<PrologueTracker progress={defaultProgress('gatomon')} />))
    .toContain('집에서 빛을 목격하고 친구들의 소식을 기다린다');
});
