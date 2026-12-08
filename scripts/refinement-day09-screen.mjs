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

async function hold(page, key, milliseconds) {
  await page.keyboard.down(key);
  await page.waitForTimeout(milliseconds);
  await page.keyboard.up(key);
}

async function seekEncounter(page) {
  const flee = page.getByRole('button', { name: '도주' });
  for (let attempt = 0; attempt < 16 && !await flee.isVisible(); attempt++) {
    await hold(page, attempt % 2 === 0 ? 'ArrowRight' : 'ArrowLeft', 650);
    await page.waitForTimeout(180);
  }
  await flee.waitFor({ timeout: 5000 });
}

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
    const { BattleScene } = await import('/src/game/scenes/BattleScene.ts');
    const create = BattleScene.prototype.create;
    BattleScene.prototype.create = function (...args) {
      window.day09Battle = this;
      return create.apply(this, args);
    };
  });
  await page.getByRole('button', { name: '새 게임' }).click();
  await page.getByRole('button', { name: '선택' }).first().click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('전투맵검수');
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('radio', { name: /아구몬/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  const dialogue = page.getByRole('region', { name: '대화' });
  await dialogue.waitFor();
  await enterFirstField(page);
  const canvasSize = await page.locator('canvas').evaluate((canvas) => ({ width: canvas.width, height: canvas.height }));
  assert.deepEqual(canvasSize, { width: 640, height: 360 });
  await page.getByText('전투맵검수 · 디지털 월드').waitFor({ timeout: 5000 });
  await hold(page, 'ArrowRight', 550);
  await page.getByText('전투맵검수 · 숲').waitFor({ timeout: 5000 });
  await hold(page, 'ArrowRight', 4000);
  await page.screenshot({ path: resolve(evidence, 'day-09-forest-contact-before.png') });
  await seekEncounter(page);
  await page.screenshot({ path: resolve(evidence, 'day-09-arena-entry.png') });

  // The visible boulder corners are rounded, so the collision should let the player slip by.
  const cornerPointWalkable = await page.evaluate(async () => {
    const { isArenaPositionWalkable } = await import('/src/domain/arena.ts');
    return isArenaPositionWalkable(284, 130);
  });
  assert.equal(cornerPointWalkable, true, 'rounded boulder corner should stay walkable');
  await page.evaluate(() => {
    window.day09Battle.originalEnemySpeed = window.day09Battle.enemySpeed;
    window.day09Battle.enemySpeed = 0;
    window.day09Battle.player.setPosition(284, 130);
  });
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(160);
  await page.keyboard.up('ArrowRight');
  const roundedCornerPosition = await page.evaluate(() => ({
    x: window.day09Battle.player.x, y: window.day09Battle.player.y,
  }));
  assert(roundedCornerPosition.x > 282 && roundedCornerPosition.y === 130,
    `player should pass the rectangular corner with a smooth curve, got ${JSON.stringify(roundedCornerPosition)}`);
  await page.screenshot({ path: resolve(evidence, 'day-09-arena-rounded-rock-corner.png') });
  await page.evaluate(() => {
    window.day09Battle.enemySpeed = window.day09Battle.originalEnemySpeed;
    window.day09Battle.player.setPosition(180, 180);
  });
  await page.waitForTimeout(80);

  // Move beside the upper boulder, then return through the open central lane.
  await hold(page, 'ArrowUp', 600);
  await hold(page, 'ArrowRight', 1000);
  await page.screenshot({ path: resolve(evidence, 'day-09-arena-rock-collision.png') });
  await hold(page, 'ArrowDown', 660);
  await hold(page, 'ArrowRight', 650);
  await page.screenshot({ path: resolve(evidence, 'day-09-arena-open-lane.png') });
  await hold(page, 'ArrowDown', 1800);
  await page.screenshot({ path: resolve(evidence, 'day-09-arena-forest-edge.png') });
  await page.getByRole('button', { name: '도주' }).click();
  await page.getByText('전투맵검수 · 숲').waitFor({ timeout: 5000 });
  await page.screenshot({ path: resolve(evidence, 'day-09-return-after-flee.png') });
  await page.waitForTimeout(500);
  assert(!await page.getByRole('button', { name: '도주' }).isVisible(), 'contact grace after fleeing');

  await seekEncounter(page);
  const result = page.getByRole('region', { name: '전투 결과' });
  for (let attack = 0; attack < 28 && !await result.isVisible(); attack++) {
    await page.mouse.move(1050, 360);
    await page.mouse.down({ button: 'right' });
    await page.waitForTimeout(80);
    await page.mouse.up({ button: 'right' });
    await page.waitForTimeout(350);
  }
  await result.getByRole('heading', { name: '승리' }).waitFor({ timeout: 5000 });
  await page.screenshot({ path: resolve(evidence, 'day-09-arena-victory.png') });
  await result.getByRole('button', { name: '필드 복귀' }).click();
  await page.getByText('전투맵검수 · 숲').waitFor({ timeout: 5000 });
  await page.screenshot({ path: resolve(evidence, 'day-09-return-after-victory.png') });

  await seekEncounter(page);
  await hold(page, 'ArrowRight', 1400);
  await result.getByRole('heading', { name: '패배' }).waitFor({ timeout: 75000 });
  await page.screenshot({ path: resolve(evidence, 'day-09-arena-defeat.png') });
  await result.getByRole('button', { name: '필드 복귀' }).click();
  await page.getByText('전투맵검수 · 숲').waitFor({ timeout: 5000 });
  await page.screenshot({ path: resolve(evidence, 'day-09-return-after-defeat.png') });
  assert.deepEqual(errors, [], 'browser page errors');
  console.log('Day 09 Chrome: entry, obstacle, open lane, flee, victory, defeat, forest return; 0 page errors');
} finally {
  await browser?.close();
  await server.close();
}
