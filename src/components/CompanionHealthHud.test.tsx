import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CompanionHealthHud } from './CompanionHealthHud';

it('renders each companion HP and an accessible meter', () => {
  const html = renderToStaticMarkup(<CompanionHealthHud members={[
    { roleId: 'friendship', current: 52, max: 60, level: 1, formId: 'gabumon', affinity: 20 },
    { roleId: 'love', current: 0, max: 50, level: 1, formId: 'piyomon', affinity: 10 },
  ]} />);
  expect(html).toContain('friendship (gabumon) Lv1 52/60');
  expect(html).toContain('love (piyomon) Lv1 0/50');
  expect(html).toContain('친밀도 20');
  expect(html).toContain('전투불능');
  expect(html).toContain('aria-label="friendship 체력"');
});
