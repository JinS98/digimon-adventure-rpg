import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { defaultProgress } from '../domain/progressData';
import { GrowthHud } from './GrowthHud';

it('shows level, form, experience progress, and energy with accessible meters', () => {
  const progress = { ...defaultProgress(), experience: 10, energy: 60 };
  const html = renderToStaticMarkup(<GrowthHud progress={progress} />);
  expect(html).toContain('Lv1');
  expect(html).toContain('Lv2까지 10');
  expect(html).toContain('value="50"');
  expect(html).toContain('value="60"');
  expect(html).toContain('aria-label="진화 에너지"');
});
