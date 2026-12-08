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
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${address.port}/`);
  await page.getByRole('button', { name: '새 게임' }).click();
  await page.getByRole('button', { name: '선택' }).first().click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('배경검수');
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('radio', { name: /아구몬/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  const dialogue = page.getByRole('region', { name: '대화' });
  await dialogue.waitFor();
  await dialogue.locator('img[src^="/assets/portraits/adventure-"]').first().waitFor();
  await page.screenshot({ path: resolve(evidence, 'opening-dialogue-v2.png') });
  await enterFirstField(page, async () => {
    await page.screenshot({ path: resolve(evidence, 'opening-camp-v2.png') });
  });
  await page.getByText('배경검수 · 디지털 월드').waitFor({ timeout: 5000 });
  await page.screenshot({ path: resolve(evidence, 'opening-field-v2.png') });
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.waitForTimeout(250);
  await page.screenshot({ path: resolve(evidence, 'opening-field-1920-v2.png') });
  await hold(page, 'ArrowRight', 550);
  await page.getByText('배경검수 · 숲').waitFor({ timeout: 5000 });
  await page.screenshot({ path: resolve(evidence, 'opening-grove-1920-v2.png') });
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.waitForTimeout(250);
  await page.screenshot({ path: resolve(evidence, 'opening-grove-v2.png') });
  const alternative = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  alternative.on('pageerror', (error) => errors.push(error.message));
  await alternative.goto(`http://127.0.0.1:${address.port}/`);
  await alternative.getByRole('button', { name: '새 게임' }).click();
  await alternative.getByRole('button', { name: '선택' }).first().click();
  await alternative.getByRole('button', { name: '다음' }).click();
  await alternative.getByRole('textbox', { name: '플레이어 이름' }).fill('대체검수');
  await alternative.getByRole('button', { name: '다음' }).click();
  await alternative.getByRole('radio', { name: /파피몬/ }).check();
  await alternative.getByRole('button', { name: '다음' }).click();
  await alternative.getByRole('button', { name: '확정하고 시작' }).click();
  const alternativeDialogue = alternative.getByRole('region', { name: '대화' });
  await alternativeDialogue.waitFor();
  for (let step = 0; step < 100 && await alternativeDialogue.isVisible(); step++)
    await alternativeDialogue.getByRole('button').first().click();
  await alternative.screenshot({ path: resolve(evidence, 'opening-camp-gabumon-v2.png') });
  assert.deepEqual(errors, []);
  console.log('Opening backgrounds Chrome: Agumon camp → field → grove at 1280/1920, Gabumon camp, dialogue portrait; no page errors');
} finally {
  await browser?.close();
  await server.close();
}
