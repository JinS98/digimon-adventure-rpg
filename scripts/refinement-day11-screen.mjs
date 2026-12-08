import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { enterFirstField } from './prologue-screen-route.mjs';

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
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('타격검수');
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('radio', { name: /아구몬/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  const dialogue = page.getByRole('region', { name: '대화' });
  await dialogue.waitFor();
  await enterFirstField(page);
  await page.getByText('타격검수 · 디지털 월드').waitFor();
  await hold(page, 'ArrowRight', 550);
  await page.getByText('타격검수 · 숲').waitFor();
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
  const enemyMeter = hud.getByLabel('가즈몬 체력');
  const before = await enemyMeter.evaluate((meter) => meter.value);
  await page.mouse.click(920, 360);
  await page.waitForTimeout(150);
  assert.equal(await enemyMeter.evaluate((meter) => meter.value), before, 'pointer click no longer attacks');
  await hold(page, 'ArrowRight', 70);
  await hold(page, 'q', 100);
  await page.waitForTimeout(230);
  await page.screenshot({ path: resolve(evidence, 'day-11-baby-flame-flight.png') });
  await page.waitForFunction((hp) => document.querySelector('progress[aria-label="가즈몬 체력"]')?.value < hp,
    before, { timeout: 5000 });
  const afterFlame = await enemyMeter.evaluate((meter) => meter.value);
  await page.screenshot({ path: resolve(evidence, 'day-11-baby-flame-hit.png') });
  await hold(page, 'r', 100);
  await page.waitForTimeout(130);
  await page.screenshot({ path: resolve(evidence, 'day-11-rapid-shot-flight.png') });
  await page.waitForFunction((hp) => document.querySelector('progress[aria-label="가즈몬 체력"]')?.value < hp,
    afterFlame, { timeout: 5000 });
  const beforeMiss = await enemyMeter.evaluate((meter) => meter.value);
  await hold(page, 'ArrowLeft', 90);
  await page.waitForTimeout(1000);
  await hold(page, 'r', 100);
  await page.waitForTimeout(900);
  assert.equal(await enemyMeter.evaluate((meter) => meter.value), beforeMiss, 'aimed-away shot misses');
  await page.setViewportSize({ width: 640, height: 360 });
  await page.screenshot({ path: resolve(evidence, 'day-11-effects-640.png') });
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
    window.day11Boss = { game, bridge };
    const field = createFieldSnapshot('sample-grove', { x: 700, y: 430 }, 'right', new Map(), new Map());
    const context = createBattleContext('boss-001', 'normal', field, 'agumon', new Set(['friendship']));
    game.events.once('ready', () => game.scene.start('Battle', context));
  });
  await boss.getByLabel('전투 상태').waitFor({ timeout: 8000 });
  await boss.evaluate(() => {
    const { game, bridge } = window.day11Boss;
    bridge.sendCommand({ type: 'set-battle-level', sceneId: 'Battle', level: 2 });
    bridge.sendCommand({ type: 'set-battle-form', sceneId: 'Battle', formId: 'greymon', mode: 'sync' });
    const scene = game.scene.getScene('Battle');
    scene.player.x = 300;
    scene.enemyAttack = 0;
    bridge.sendCommand({ type: 'set-companion-order', sceneId: 'Battle', mode: 'defend' });
  });
  await boss.waitForTimeout(100);
  assert(await boss.evaluate(() => {
    const scene = window.day11Boss.game.scene.getScene('Battle');
    return scene.companionOrder === 'defend' && scene.companions[0].targetId === null;
  }), 'defense order holds companion outside the player perimeter');
  await boss.evaluate(() => window.day11Boss.bridge.sendCommand({
    type: 'set-companion-order', sceneId: 'Battle', mode: 'rally',
  }));
  const bossHud = boss.getByLabel('전투 상태');
  await bossHud.getByText('그레이몬 · Lv2').waitFor();
  await hold(boss, 'ArrowRight', 70);
  await hold(boss, 'q', 100);
  await boss.waitForFunction(() => window.day11Boss.game.scene.getScene('Battle').projectiles.length > 0,
    undefined, { timeout: 5000 });
  await boss.screenshot({ path: resolve(evidence, 'day-11-mega-flame-flight.png') });
  await boss.waitForFunction(() => window.day11Boss.game.scene.getScene('Battle').enemyHealth.current < 120,
    undefined, { timeout: 5000 });
  const afterMega = await boss.evaluate(() => window.day11Boss.game.scene.getScene('Battle').enemyHealth.current);
  await boss.screenshot({ path: resolve(evidence, 'day-11-mega-flame-hit.png') });
  await boss.evaluate(() => { window.day11Boss.game.scene.getScene('Battle').player.x = 410; });
  await hold(boss, 'e', 100);
  await boss.waitForFunction((hp) => window.day11Boss.game.scene.getScene('Battle').enemyHealth.current < hp,
    afterMega, { timeout: 5000 });
  const afterMelee = await boss.evaluate(() => window.day11Boss.game.scene.getScene('Battle').enemyHealth.current);
  await boss.screenshot({ path: resolve(evidence, 'day-11-melee-hit.png') });
  await boss.waitForTimeout(400);
  await hold(boss, 'r', 100);
  await boss.waitForFunction((hp) => window.day11Boss.game.scene.getScene('Battle').enemyHealth.current < hp,
    afterMelee, { timeout: 5000 });
  const afterRapid = await boss.evaluate(() => window.day11Boss.game.scene.getScene('Battle').enemyHealth.current);
  await boss.waitForTimeout(400);
  await boss.evaluate(() => {
    const { bridge, game } = window.day11Boss;
    bridge.sendCommand({ type: 'resolve-boss-crisis', sceneId: 'Battle' });
    const scene = game.scene.getScene('Battle');
    scene.enemySpeed = 0;
    scene.player.setPosition(scene.enemy.x - 20, scene.enemy.y);
    scene.aimDirection = { x: 1, y: 0 };
    scene.enemyHitWindow.invulnerableMs = 0;
  });
  await hold(boss, 'z', 100);
  await boss.waitForFunction((hp) => window.day11Boss.game.scene.getScene('Battle').enemyHealth.current < hp,
    afterRapid, { timeout: 4000 });
  await boss.screenshot({ path: resolve(evidence, 'day-11-basic-melee.png') });
  const afterBasicMelee = await boss.evaluate(() => window.day11Boss.game.scene.getScene('Battle').enemyHealth.current);
  await boss.waitForTimeout(400);
  await hold(boss, 'x', 100);
  await boss.waitForFunction((hp) => window.day11Boss.game.scene.getScene('Battle').enemyHealth.current < hp,
    afterBasicMelee, { timeout: 4000 });
  await boss.screenshot({ path: resolve(evidence, 'day-11-basic-projectile.png') });
  await boss.evaluate(() => {
    const scene = window.day11Boss.game.scene.getScene('Battle');
    const state = { x: scene.player.x, y: scene.player.y, direction: { x: 0, y: 0 }, age: 0 };
    scene.enemyProjectiles.push({ state,
      sprite: scene.fx.projectile('warm-flash', state.x, state.y, 0) });
  });
  const beforeDodge = await boss.evaluate(() => window.day11Boss.game.scene.getScene('Battle').playerHealth.current);
  await hold(boss, ' ', 50);
  await boss.waitForTimeout(100);
  assert.equal(await boss.evaluate(() => window.day11Boss.game.scene.getScene('Battle').playerHealth.current), beforeDodge,
    'dodge invulnerability preserves HP');
  await boss.screenshot({ path: resolve(evidence, 'day-11-dodge-preview.png') });
  await boss.evaluate(() => window.day11Boss.bridge.sendCommand({ type: 'leave-battle', sceneId: 'Battle', mode: 'flee' }));
  await boss.waitForFunction(() => {
    const scene = window.day11Boss.game.scene.getScene('Battle');
    return scene.fx === null && scene.projectiles.length === 0 && scene.enemyProjectiles.length === 0;
  }, undefined, { timeout: 3000 });
  assert.deepEqual(bossErrors, [], 'boss preview page errors');
  console.log('Day 11 Chrome: Baby Flame and Rapid Shot hit/miss, Mega Flame/melee/basic attacks/defense/dodge preview and cleanup; 0 page errors');
} finally {
  await browser?.close();
  await server.close();
}
