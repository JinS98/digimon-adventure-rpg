import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const evidence = resolve('docs/refinement/evidence');
await mkdir(evidence, { recursive: true });
const server = await createServer({ server: { host: '127.0.0.1', port: 0 } });
let browser;
async function hold(page, key, ms) {
  await page.keyboard.down(key);
  await page.waitForTimeout(ms);
  await page.keyboard.up(key);
}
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
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('전투HUD검수');
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('radio', { name: /아구몬/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  const dialogue = page.getByRole('region', { name: '대화' });
  await dialogue.waitFor();
  for (let step = 0; step < 100 && await dialogue.isVisible(); step++)
    await dialogue.getByRole('button').first().click();
  await hold(page, 'ArrowUp', 3800);
  await page.getByText('전투HUD검수 · 디지털 월드').waitFor();
  await hold(page, 'ArrowRight', 550);
  await page.getByText('전투HUD검수 · 숲').waitFor();
  await hold(page, 'ArrowRight', 4000);
  const flee = page.getByRole('button', { name: '도주' });
  for (let attempt = 0; attempt < 16 && !await flee.isVisible(); attempt++) {
    await hold(page, attempt % 2 === 0 ? 'ArrowRight' : 'ArrowLeft', 650);
    await page.waitForTimeout(180);
  }
  await flee.waitFor({ timeout: 5000 });
  const hud = page.getByLabel('전투 상태');
  await hud.waitFor();
  assert.equal(await hud.locator('img').count(), 3);
  assert(await hud.getByLabel(/1번 베이비 플레임/).isVisible());
  assert(await hud.getByLabel('가즈몬 체력').isVisible());
  assert(await hud.locator('img').evaluateAll((images) => images.every((img) => img.complete && img.naturalWidth === 32)));
  await page.screenshot({ path: resolve(evidence, 'day-10-battle-hud-entry.png') });
  await hold(page, 'q', 100);
  await page.waitForTimeout(300);
  assert(await hud.getByLabel(/1번 베이비 플레임.*초/).isVisible(), 'skill cooldown appears');
  await page.screenshot({ path: resolve(evidence, 'day-10-battle-hud-cooldown.png') });
  await page.setViewportSize({ width: 640, height: 360 });
  assert(await hud.isVisible(), 'HUD remains visible at logical resolution');
  await page.screenshot({ path: resolve(evidence, 'day-10-battle-hud-640.png') });
  await flee.click();
  await hud.waitFor({ state: 'detached' });
  assert.equal(await hud.count(), 0, 'battle HUD clears on exit');
  assert.deepEqual(errors, [], 'normal battle page errors');

  // Story boss trigger arrives on Day 15; render the real scene and React HUD in a preview harness.
  const boss = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const bossErrors = [];
  boss.on('pageerror', (error) => bossErrors.push(error.message));
  await boss.goto(origin);
  await boss.evaluate(async () => {
    const [{ createGame }, { GameBridge }, { createDefaultBindings },
      { createBattleContext }, { createFieldSnapshot }, React, ReactDom, { BattleHud }] = await Promise.all([
      import('/src/game/createGame.ts'), import('/src/game/gameBridge.ts'),
      import('/src/domain/keyBindings.ts'), import('/src/domain/battleContext.ts'),
      import('/src/domain/fieldSnapshot.ts'), import('/node_modules/.vite/deps/react.js'),
      import('/node_modules/.vite/deps/react-dom_client.js'), import('/src/components/BattleHud.tsx'),
    ]);
    document.getElementById('root').style.display = 'none';
    const parent = document.createElement('div');
    parent.style.cssText = 'position:absolute;inset:0;background:#172b29';
    document.body.append(parent);
    const overlay = document.createElement('div');
    overlay.className = 'battle-hud-preview';
    parent.append(overlay);
    const root = (ReactDom.createRoot ?? ReactDom.default.createRoot)(overlay);
    const bridge = new GameBridge();
    let view = null;
    let companions = [];
    const render = () => view && root.render((React.createElement ?? React.default.createElement)(BattleHud, { view, companions }));
    bridge.onEvent((event) => {
      if (event.type === 'battle-hud') { view = event.view; render(); }
      if (event.type === 'companion-health') { companions = event.members; render(); }
    });
    const game = createGame(parent, bridge, createDefaultBindings(), () => 'normal');
    window.day10Boss = { game, bridge };
    const field = createFieldSnapshot('sample-grove', { x: 700, y: 430 }, 'right', new Map(), new Map());
    const context = createBattleContext('boss-001', 'normal', field, 'agumon', new Set(['friendship', 'purity']));
    game.events.once('ready', () => game.scene.start('Battle', context));
  });
  await boss.getByLabel('전투 상태').waitFor({ timeout: 8000 });
  await boss.evaluate(() => {
    const { game, bridge } = window.day10Boss;
    bridge.sendCommand({ type: 'set-battle-level', sceneId: 'Battle', level: 2 });
    bridge.sendCommand({ type: 'set-battle-form', sceneId: 'Battle', formId: 'greymon', mode: 'sync' });
    const scene = game.scene.getScene('Battle');
    scene.applyEnemyDamage(50);
    scene.companions.find((member) => member.roleId === 'friendship').health = { current: 0, max: 60 };
    scene.playerHealth = { current: 67, max: 108 };
    scene.emitCompanionHealth();
    scene.emitBattleHud();
  });
  const bossHud = boss.getByLabel('전투 상태');
  await bossHud.getByText('보스 · 2페이즈').waitFor();
  await bossHud.getByText('전투불능').waitFor();
  await bossHud.getByText('그레이몬 · Lv2').waitFor();
  await boss.waitForFunction(() => window.day10Boss.game.scene.getScene('Battle').playerHealth.current > 67, undefined, { timeout: 8000 });
  assert(await bossHud.getByLabel('그레이몬 · Lv2 체력').evaluate((meter) => meter.value > 67), 'support healing reaches React HUD');
  await boss.screenshot({ path: resolve(evidence, 'day-10-boss-hud-preview.png') });
  assert.deepEqual(bossErrors, [], 'boss preview page errors');
  console.log('Day 10 Chrome: normal entry/cooldown/exit, boss phase/form/companion preview; 0 page errors');
} finally {
  await browser?.close();
  await server.close();
}
