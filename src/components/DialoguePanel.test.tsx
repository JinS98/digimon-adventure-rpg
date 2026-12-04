import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { DialoguePanel } from './DialoguePanel';

it('shows current line, progress, and a completion label on the final line', () => {
  const lines = [
    { id: 'one', speaker: 'friendship' as const, text: '첫 문장' },
    { id: 'two', speaker: 'player' as const, text: '둘째 문장' },
  ];
  const first = renderToStaticMarkup(<DialoguePanel lines={lines} index={0} playerName="검수자" playerRoleId="courage" onNext={() => {}} onClose={() => {}} />);
  expect(first).toContain('동료 · friendship');
  expect(first).toContain('data-portrait-role="friendship"');
  expect(first).toContain('/assets/portraits/adventure-friendship-v1.png');
  expect(first).toContain('1/2');
  expect(first).toContain('타이핑 건너뛰기');
  expect(first).toContain('aria-label="첫 문장"');
  const last = renderToStaticMarkup(<DialoguePanel lines={lines} index={1} playerName="검수자" playerRoleId="courage" onNext={() => {}} onClose={() => {}} />);
  expect(last).toContain('검수자');
  expect(last).toContain('data-portrait-role="player"');
  expect(last).not.toContain('data-portrait-role="friendship"');
  expect(last).toContain('타이핑 건너뛰기');
  expect(renderToStaticMarkup(<DialoguePanel lines={lines} index={2} playerName="검수자" playerRoleId="courage" onNext={() => {}} onClose={() => {}} />)).toBe('');
});

it('uses the role-specific curious and cheerful portrait images', () => {
  const base = { id: 'one', speaker: 'friendship' as const, text: '표정 확인' };
  for (const expression of ['curious', 'cheerful'] as const) {
    const markup = renderToStaticMarkup(<DialoguePanel lines={[{ ...base, expression }]}
      index={0} playerName="검수자" playerRoleId="courage" onNext={() => {}} onClose={() => {}} />);
    expect(markup).toContain(`data-expression="${expression}"`);
    expect(markup).toContain(`/assets/portraits/adventure-friendship-${expression}-v1.png`);
  }
});
