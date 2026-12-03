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
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${address.port}/`);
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
  const dialogue = page.getByRole('region', { name: '대화' });
  await dialogue.waitFor();
  for (let step = 0; step < 100 && await dialogue.isVisible(); step++) {
    await dialogue.getByRole('button').first().click();
  }
  await page.screenshot({ path: resolve(evidence, 'day-06-field-agumon-1280.png') });
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(300);
  await page.keyboard.up('ArrowRight');
  await page.screenshot({ path: resolve(evidence, 'day-06-field-agumon-right-1280.png') });
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(300);
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(3800);
  await page.keyboard.up('ArrowUp');
  await page.getByText('그래픽검수 · 디지털 월드').waitFor({ timeout: 5000 });
  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(350);
  await page.keyboard.up('ArrowDown');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(2600);
  await page.keyboard.up('ArrowRight');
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
  for (let attempt = 0; attempt < 12 && !await page.getByRole('button', { name: '도주' }).isVisible(); attempt++) {
    await page.keyboard.down(attempt % 2 === 0 ? 'ArrowLeft' : 'ArrowRight');
    await page.waitForTimeout(850);
    await page.keyboard.up(attempt % 2 === 0 ? 'ArrowLeft' : 'ArrowRight');
    await page.waitForTimeout(750);
  }
  await page.getByRole('button', { name: '도주' }).waitFor({ timeout: 3500 });
  await page.locator('canvas').click({ position: { x: 500, y: 300 } });
  await page.keyboard.down('f');
  await page.waitForTimeout(120);
  await page.keyboard.up('f');
  await page.getByText('Lv2 · greymon').waitFor({ timeout: 2000 });
  await page.screenshot({ path: resolve(evidence, 'day-06-battle-greymon-1280.png') });
  console.log('Greymon second battle screenshot captured');
  assert.deepEqual(errors, [], 'browser page errors');
  console.log('Day 06 Chrome field/battle interaction passed with 0 page errors');
} finally {
  await browser?.close();
  await server.close();
}
