import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { createServer } from 'vite';
import { enterFirstField, holdWorldKey } from './prologue-screen-route.mjs';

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
    const create = PrototypeScene.prototype.create;
    PrototypeScene.prototype.create = function (...args) {
      window.day05DepthScene = this;
      return create.apply(this, args);
    };
  });
  await page.getByRole('button', { name: '새 게임' }).click();
  await page.getByRole('button', { name: '선택' }).first().click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('숲전경검수');
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('radio', { name: /아구몬/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  await page.getByRole('region', { name: '대화' }).waitFor();
  await enterFirstField(page);
  await page.getByText('숲전경검수 · 디지털 월드').waitFor();
  await holdWorldKey(page, 'ArrowRight', 550);
  await page.getByText('숲전경검수 · 숲').waitFor();
  await page.waitForFunction(() => window.day05DepthScene?.mapId === 'sample-grove'
    && window.day05DepthScene.forestForeground.length === 3);
  await page.screenshot({ path: resolve(evidence, 'day-05-depth-forest-entry.png') });
  const softenedEdge = await page.evaluate(() => {
    const scene = window.day05DepthScene;
    const legacyCanOccupy = (x, y) => {
      for (const offsetX of [-9, 9]) for (const offsetY of [5, 12])
        if (scene.collisionLayer.getTileAtWorldXY(x + offsetX, y + offsetY)?.index === 2) return false;
      return true;
    };
    for (let y = 96; y < 736; y += 2) for (let x = 64; x < 1216; x += 2)
      if (scene.canOccupy(x, y) && !legacyCanOccupy(x, y)) return { x, y };
    return null;
  });
  assert(softenedEdge, 'the forest should expose a narrow walkable margin at painted foliage edges');
  const start = await page.evaluate(() => ({
    waterFrame: window.day05DepthScene.forestWaterFrame,
    player: { x: window.day05DepthScene.actor.x, y: window.day05DepthScene.actor.y },
  }));
  await holdWorldKey(page, 'ArrowRight', 2000);
  await holdWorldKey(page, 'ArrowDown', 2200);
  await page.screenshot({ path: resolve(evidence, 'day-05-depth-pond-before.png') });
  await page.waitForTimeout(720);
  const later = await page.evaluate(() => ({
    waterFrame: window.day05DepthScene.forestWaterFrame,
    player: { x: window.day05DepthScene.actor.x, y: window.day05DepthScene.actor.y },
  }));
  assert(later.waterFrame > start.waterFrame, 'forest water overlay did not advance');
  await page.screenshot({ path: resolve(evidence, 'day-05-depth-pond-after.png') });
  const before = PNG.sync.read(await readFile(resolve(evidence, 'day-05-depth-pond-before.png')));
  const after = PNG.sync.read(await readFile(resolve(evidence, 'day-05-depth-pond-after.png')));
  let changedWaterPixels = 0;
  for (let y = 550; y < before.height; y += 1) for (let x = 0; x < before.width; x += 1) {
    const offset = (y * before.width + x) * 4;
    if (before.data[offset] !== after.data[offset]
      || before.data[offset + 1] !== after.data[offset + 1]
      || before.data[offset + 2] !== after.data[offset + 2]) changedWaterPixels += 1;
  }
  assert(changedWaterPixels > 100, `pond pixels did not animate: ${changedWaterPixels}`);
  await holdWorldKey(page, 'ArrowRight', 1300);
  if (await page.getByRole('button', { name: '도주' }).isVisible())
    await page.getByRole('button', { name: '도주' }).click();
  await page.screenshot({ path: resolve(evidence, 'day-05-depth-canopy.png') });
  assert.deepEqual(errors, []);
  console.log('Day 05 forest Chrome: camp→field→forest; three foreground masks; softened edge',
    softenedEdge, '; pond frame', start, later, { changedWaterPixels }, '; no page errors');
} finally {
  await browser?.close();
  await server.close();
}
