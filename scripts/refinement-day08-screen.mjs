import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const evidence = resolve('docs/refinement/evidence');
await mkdir(evidence, { recursive: true });
const server = await createServer({ server: { host: '127.0.0.1', port: 0 } });
let browser;
try {
  await server.listen();
  const address = server.httpServer.address();
  assert(address && typeof address !== 'string');
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-gpu'] });
  const origin = `http://127.0.0.1:${address.port}`;
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(origin);
  await page.getByRole('button', { name: '새 게임' }).click();
  await page.getByRole('button', { name: '선택' }).first().click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('디지몬검수');
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('radio', { name: /아구몬/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  const dialogue = page.getByRole('region', { name: '대화' });
  await dialogue.waitFor();
  for (let step = 0; step < 100 && await dialogue.isVisible(); step++)
    await dialogue.getByRole('button').first().click();
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(3800);
  await page.keyboard.up('ArrowUp');
  await page.getByText('디지몬검수 · 디지털 월드').waitFor({ timeout: 5000 });
  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(170);
  await page.keyboard.up('ArrowDown');
  await page.keyboard.down('t');
  await page.waitForTimeout(140);
  await page.keyboard.up('t');
  for (let step = 0; step < 30 && await dialogue.isVisible(); step++)
    await dialogue.getByRole('button').first().click();
  const joined = await page.evaluate(() => JSON.parse(localStorage.getItem('digimon-adventure-progress') ?? '{}').joinedRoleIds ?? []);
  assert(joined.includes('friendship'), 'friendship companion must join through field interaction');
  await page.screenshot({ path: resolve(evidence, 'day-08-field-companion.png') });
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(170);
  await page.keyboard.up('ArrowUp');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(450);
  await page.keyboard.up('ArrowRight');
  await page.getByText('디지몬검수 · 숲').waitFor({ timeout: 5000 });
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(4050);
  await page.keyboard.up('ArrowRight');
  await page.screenshot({ path: resolve(evidence, 'day-08-forest-roamer.png') });
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(2500);
  await page.keyboard.up('ArrowRight');
  await page.getByRole('button', { name: '도주' }).waitFor({ timeout: 8000 });
  await page.screenshot({ path: resolve(evidence, 'day-08-battle-roamer-companion.png') });
  assert.deepEqual(errors, [], 'normal play page errors');

  // The boss has no field trigger until Day 15. Render its current battle scene in a separate
  // browser page with a valid context, without claiming that the boss story is playable.
  const bossPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const bossErrors = [];
  bossPage.on('pageerror', (error) => bossErrors.push(error.message));
  await bossPage.goto(origin);
  await bossPage.evaluate(async () => {
    const [{ createGame }, { GameBridge }, { createDefaultBindings },
      { createBattleContext }, { createFieldSnapshot }] = await Promise.all([
      import('/src/game/createGame.ts'),
      import('/src/game/gameBridge.ts'), import('/src/domain/keyBindings.ts'),
      import('/src/domain/battleContext.ts'), import('/src/domain/fieldSnapshot.ts'),
    ]);
    const root = document.getElementById('root');
    if (root) root.style.display = 'none';
    const parent = document.createElement('div');
    parent.id = 'day08-boss-preview';
    parent.style.cssText = 'width:1280px;height:720px;display:flex;align-items:center;justify-content:center;background:#172b29';
    document.body.append(parent);
    const game = createGame(parent, new GameBridge(), createDefaultBindings(), () => 'normal');
    window.day08BossGame = game;
    const field = createFieldSnapshot('sample-grove', { x: 700, y: 430 }, 'right', new Map(), new Map());
    const context = createBattleContext('boss-001', 'normal', field, 'agumon', new Set(['friendship']));
    game.events.once('ready', () => game.scene.start('Battle', context));
  });
  await bossPage.waitForFunction(() => window.day08BossGame?.scene.getScene('Battle')?.enemyVisual?.texture?.key === 'digimon-guardian-fan', undefined, { timeout: 5000 });
  await bossPage.screenshot({ path: resolve(evidence, 'day-08-boss-preview.png') });
  assert.deepEqual(bossErrors, [], 'boss preview page errors');
  console.log('Day 08 Chrome: field companion, forest roamer, normal battle, boss scene preview; 0 page errors');
} finally {
  await browser?.close();
  await server.close();
}
