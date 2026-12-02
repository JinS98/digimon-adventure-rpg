import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { StoryJournal } from './StoryJournal';
import { defaultProgress } from '../domain/progressData';

it('renders an empty journal and unlocked recaps without hidden entries', () => {
  const empty = renderToStaticMarkup(<StoryJournal progress={defaultProgress()} />);
  expect(empty).toContain('아직 기록된 이야기가 없습니다.');
  const progress = { ...defaultProgress(), flags: ['roamer-defeated'] };
  const html = renderToStaticMarkup(<StoryJournal progress={progress} />);
  expect(html).toContain('첫 승리');
  expect(html).not.toContain('숲의 입구');
});
