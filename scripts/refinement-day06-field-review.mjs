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
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('동행검수');
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('radio', { name: /아구몬/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  const canvasSize = await page.locator('canvas').evaluate((canvas) => ({ width: canvas.width, height: canvas.height }));
  assert.deepEqual(canvasSize, { width: 640, height: 360 });
  const dialogue = page.getByRole('region', { name: '대화' });
  await dialogue.waitFor();
  for (let step = 0; step < 100 && await dialogue.isVisible(); step++) {
    await dialogue.getByRole('button').first().click();
  }
  await page.screenshot({ path: resolve(evidence, 'day-06-human-partner-camp-1280.png') });
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(3800);
  await page.keyboard.up('ArrowUp');
  await page.getByText('동행검수 · 디지털 월드').waitFor({ timeout: 5000 });
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(550);
  await page.keyboard.up('ArrowRight');
  await page.getByText('동행검수 · 숲').waitFor({ timeout: 5000 });
  await page.screenshot({ path: resolve(evidence, 'day-06-human-partner-forest-entry-1280.png') });
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(1200);
  await page.keyboard.up('ArrowRight');
  await page.screenshot({ path: resolve(evidence, 'day-06-human-partner-forest-trail-1280.png') });
  assert.deepEqual(errors, [], 'browser page errors');
  console.log('Human leader + partner: camp → field → Day 05 forest passed, 0 page errors');
} finally {
  await browser?.close();
  await server.close();
}
