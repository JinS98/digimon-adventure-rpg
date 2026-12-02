import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { InventoryPanel } from './InventoryPanel';
import { defaultProgress } from '../domain/progressData';

it('renders an accessible closed inventory toggle', () => {
  const html = renderToStaticMarkup(<InventoryPanel progress={defaultProgress()} canUse onUse={() => {}} />);
  expect(html).toContain('aria-expanded="false"');
  expect(html).toContain('인벤토리 열기');
});
