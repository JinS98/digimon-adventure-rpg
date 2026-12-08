import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { BattleHud } from './BattleHud';

it('shows boss phase, live health, incapacitated companion and three distinct skill states', () => {
  const html = renderToStaticMarkup(<BattleHud view={{
    player: { current: 48, max: 108, level: 2, formId: 'greymon' },
    enemy: { id: 'guardian', current: 30, max: 120, bossPhase: 3 },
    skills: [
      { slot: 1, id: 'mega-flame', cooldownMs: 2100, cooldownDurationMs: 2200, castingMs: 180 },
      { slot: 2, id: 'guard-break', cooldownMs: 500, cooldownDurationMs: 2600, castingMs: 0 },
      { slot: 3, id: 'rapid-shot', cooldownMs: 0, cooldownDurationMs: 950, castingMs: 0 },
    ],
  }} companions={[{ roleId: 'friendship', current: 0, max: 70, level: 2,
    formId: 'garurumon', affinity: 20 }]} />);
  expect(html).toContain('그레이몬 · Lv2');
  expect(html).toContain('48 / 108');
  expect(html).toContain('보스 · 3페이즈');
  expect(html).toContain('쿠와가몬');
  expect(html).toContain('전투불능');
  expect(html).toContain('1번 메가 플레임 시전 중');
  expect(html).toContain('2번 돌파 0.5초');
  expect(html).toContain('3번 속사 사용 가능');
  expect(html).toContain('transform:scaleY(0.9545454545454546)');
  expect(html).toContain('transform:scaleY(0.19230769230769232)');
  expect(html.match(/<img /g)).toHaveLength(3);
});
