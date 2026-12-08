import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { createServer } from 'vite';
import { enterFirstField } from './prologue-screen-route.mjs';

const evidence = resolve('docs/refinement/evidence');
await mkdir(evidence, { recursive: true });
const server = await createServer({ server: { host: '127.0.0.1', port: 0 } });
let browser;
try {
  await server.listen();
  const address = server.httpServer.address();
  assert(address && typeof address !== 'string');
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-gpu'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${address.port}/`);
  await page.evaluate(async () => {
    const { PrototypeScene } = await import('/src/game/scenes/PrototypeScene.ts');
    const { BattleScene } = await import('/src/game/scenes/BattleScene.ts');
    const create = PrototypeScene.prototype.create;
    PrototypeScene.prototype.create = function (...args) {
      window.day06ReviewScene = this;
      return create.apply(this, args);
    };
    const createBattle = BattleScene.prototype.create;
    BattleScene.prototype.create = function (...args) {
      window.day06ReviewBattle = this;
      return createBattle.apply(this, args);
    };
  });
  await page.getByRole('button', { name: '새 게임' }).click();
  await page.getByRole('button', { name: '선택' }).first().click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('그래픽검수');
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('radio', { name: /아구몬/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  const canvasSize = await page.locator('canvas').evaluate((canvas) => ({ width: canvas.width, height: canvas.height }));
  assert.deepEqual(canvasSize, { width: 640, height: 360 }, 'logical game size');
  await enterFirstField(page, async () => {
    await page.screenshot({ path: resolve(evidence, 'day-06-field-agumon-1280.png') });
  });
  await page.getByText('그래픽검수 · 디지털 월드').waitFor({ timeout: 5000 });
  await page.screenshot({ path: resolve(evidence, 'day-06-first-field-agumon-1280.png') });
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(550);
  await page.keyboard.up('ArrowRight');
  await page.getByText('그래픽검수 · 숲').waitFor({ timeout: 5000 });
  await page.screenshot({ path: resolve(evidence, 'day-06-forest-agumon-1280.png') });
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(300);
  await page.keyboard.up('ArrowRight');
  await page.screenshot({ path: resolve(evidence, 'day-06-field-agumon-right-1280.png') });
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(300);
  await page.keyboard.up('ArrowLeft');
  const encounterProbe = await page.evaluate(() => {
    const scene = window.day06ReviewScene;
    const spawn = scene.findWalkableSpawn({ x: 803, y: 176 });
    scene.actor.setPosition(spawn.x, spawn.y);
    return { mapId: scene.mapId, actor: { x: scene.actor.x, y: scene.actor.y },
      monsters: scene.monsters.map((monster) => ({ id: monster.id, x: monster.patrol.x, y: monster.y })) };
  });
  console.log('Day 06 encounter probe', encounterProbe);
  await page.getByRole('button', { name: '도주' }).waitFor({ timeout: 6000 });
  await page.screenshot({ path: resolve(evidence, 'day-06-battle-agumon-1280.png') });
  const result = page.getByRole('region', { name: '전투 결과' });
  for (let attack = 0; attack < 18 && !await result.isVisible(); attack++) {
    await page.mouse.move(1050, 360);
    await page.mouse.down({ button: 'right' });
    await page.waitForTimeout(80);
    await page.mouse.up({ button: 'right' });
    await page.waitForTimeout(400);
  }
  await result.waitFor({ timeout: 3000 });
  assert(await result.getByRole('heading', { name: '승리' }).isVisible());
  await result.getByRole('button', { name: '필드 복귀' }).click();
  await result.waitFor({ state: 'hidden' });
  await page.screenshot({ path: resolve(evidence, 'day-06-postbattle-field-1280.png') });
  await page.evaluate(() => {
    const scene = window.day06ReviewScene;
    const spawn = scene.findWalkableSpawn({ x: 803, y: 176 });
    scene.actor.setPosition(spawn.x, spawn.y);
  });
  await page.getByRole('button', { name: '도주' }).waitFor({ timeout: 6000 });
  const greymonView = await page.evaluate(() => {
    const scene = window.day06ReviewBattle;
    scene.bridge.sendCommand({ type: 'set-battle-form', sceneId: 'Battle',
      formId: 'greymon', mode: 'sync' });
    return { form: scene.visibleForm, texture: scene.playerVisual.texture.key,
      textureLoaded: scene.textures.exists('partner-greymon-adventure') };
  });
  assert.deepEqual(greymonView, { form: 'greymon', texture: 'partner-greymon-adventure', textureLoaded: true },
    'Greymon artwork is loaded and applied in battle');
  assert.equal(await page.evaluate(() => window.day06ReviewBattle.playerVisual.texture.key), 'partner-greymon-adventure');
  await page.waitForTimeout(120);
  const greymonScreenshot = PNG.sync.read(await page.screenshot({
    path: resolve(evidence, 'day-06-battle-greymon-1280.png'),
  }));
  let visibleBackdropPixels = 0;
  let backdropSamples = 0;
  for (let y = 210; y < 390; y += 3) for (let x = 288; x < 330; x += 3) {
    const offset = (y * greymonScreenshot.width + x) * 4;
    if (greymonScreenshot.data[offset] > 12 || greymonScreenshot.data[offset + 1] > 12
      || greymonScreenshot.data[offset + 2] > 12) visibleBackdropPixels += 1;
    backdropSamples += 1;
  }
  assert(visibleBackdropPixels / backdropSamples > 0.9,
    `Greymon transparency exposed the battle backdrop in ${visibleBackdropPixels}/${backdropSamples} samples`);
  console.log('Greymon second battle screenshot captured');
  assert.deepEqual(errors, [], 'browser page errors');
  console.log('Day 06 Chrome field/battle interaction passed with 0 page errors');
} finally {
  await browser?.close();
  await server.close();
}
