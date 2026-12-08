import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const evidence = resolve('docs/refinement/evidence');
await mkdir(evidence, { recursive: true });
const server = await createServer({ server: { host: '127.0.0.1', port: 0 } });
let browser;
const errors = [];
const consoleErrors = [];
const flags = (page) => page.evaluate(() => JSON.parse(
  localStorage.getItem('digimon-adventure-progress') ?? '{}').flags ?? []);
async function hold(page, key, ms) {
  await page.keyboard.down(key);
  await page.waitForTimeout(ms);
  await page.keyboard.up(key);
}
async function finishDialogue(page) {
  const dialogue = page.getByRole('region', { name: '대화' });
  await dialogue.waitFor();
  for (let step = 0; step < 25 && await dialogue.isVisible(); step++)
    await dialogue.getByRole('button').first().click();
  await dialogue.waitFor({ state: 'hidden' });
}
try {
  await server.listen();
  const address = server.httpServer.address();
  assert(address && typeof address !== 'string');
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-gpu'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  await page.goto(`http://127.0.0.1:${address.port}/`);
  await page.getByRole('button', { name: '새 게임' }).click();
  await page.getByRole('button', { name: '선택' }).first().click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('모험검수');
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('radio', { name: /아구몬/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  await page.getByRole('region', { name: '대화' }).waitFor();
  await page.screenshot({ path: resolve(evidence, 'day-14-summer-snow.png') });
  await finishDialogue(page);
  assert.deepEqual(await flags(page), ['camp-snow-seen']);
  await page.waitForTimeout(400);
  await page.reload();
  await page.getByRole('button', { name: '이어하기' }).click();
  await page.getByRole('button', { name: '불러오기' }).first().click();
  await page.getByText('오로라').first().waitFor();
  await page.getByText(/조사\/대화 T/).waitFor();
  assert(!(await page.getByRole('region', { name: '대화' }).isVisible()),
    'reloaded camp must not replay completed snow dialogue');
  await page.screenshot({ path: resolve(evidence, 'day-14-aurora-camp.png') });

  await hold(page, 'ArrowUp', 2100);
  assert(!(await flags(page)).includes('camp-party-arrived'), 'camp exit must stay locked');
  await page.getByText('모험검수 · 여름 캠프').waitFor();
  await hold(page, 'ArrowDown', 850);
  await hold(page, 't', 120);
  await page.getByRole('region', { name: '대화' }).waitFor();
  await finishDialogue(page);
  assert.deepEqual(await flags(page), ['camp-snow-seen', 'camp-light-seen']);
  await page.screenshot({ path: resolve(evidence, 'day-14-camp-rift.png') });

  await hold(page, 'ArrowUp', 500);
  await hold(page, 't', 120);
  await page.getByRole('region', { name: '대화' }).waitFor();
  await finishDialogue(page);
  assert((await flags(page)).includes('camp-party-arrived'));
  await page.screenshot({ path: resolve(evidence, 'day-14-crossing-complete.png') });
  await hold(page, 'ArrowUp', 650);
  await page.getByText('모험검수 · 디지털 월드').waitFor({ timeout: 5000 });
  await page.getByRole('region', { name: '대화' }).waitFor();
  await page.screenshot({ path: resolve(evidence, 'day-14-first-arrival.png') });
  await finishDialogue(page);
  assert((await flags(page)).includes('first-arrival-seen'));
  await hold(page, 'ArrowRight', 550);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('digimon-adventure-progress') ?? '{}')
    .checkpointId === 'grove-entry', { timeout: 5000 });
  await page.screenshot({ path: resolve(evidence, 'day-14-forest-start.png') });

  await page.waitForFunction(async () => {
    const { openSaveDatabase, getSaveSlot } = await import('/src/storage/indexedDbSaveStorage.ts');
    const database = await openSaveDatabase();
    try { return (await getSaveSlot(database, 1))?.progress.checkpointId === 'grove-entry'; }
    finally { database.close(); }
  }, null, { timeout: 15000 });
  await page.reload();
  await page.getByRole('button', { name: '이어하기' }).click();
  await page.getByRole('button', { name: '불러오기' }).first().click();
  try {
    await page.waitForFunction(() => document.querySelector('.game-identity')?.textContent?.includes('숲')
      && document.querySelector('canvas'), null, { timeout: 8000 });
  } catch (error) {
    const state = await page.evaluate(() => ({ identity: document.querySelector('.game-identity')?.textContent,
      canvas: Boolean(document.querySelector('canvas')),
      alerts: document.querySelector('.game-alerts')?.textContent,
      loading: document.querySelector('.game-loading')?.textContent }));
    console.error('Restore diagnostics:', JSON.stringify({ state, errors, consoleErrors }));
    throw error;
  }
  await page.waitForTimeout(350);
  assert((await flags(page)).includes('first-arrival-seen'));
  assert(!(await page.getByRole('region', { name: '대화' }).isVisible()));
  await page.screenshot({ path: resolve(evidence, 'day-14-restored-forest.png') });
  const alternative = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  alternative.on('pageerror', (error) => errors.push(error.message));
  await alternative.goto(`http://127.0.0.1:${address.port}/`);
  await alternative.getByRole('button', { name: '새 게임' }).click();
  await alternative.getByRole('button', { name: '선택' }).first().click();
  await alternative.getByRole('button', { name: '다음' }).click();
  await alternative.getByRole('textbox', { name: '플레이어 이름' }).fill('우정검수');
  await alternative.getByRole('button', { name: '다음' }).click();
  await alternative.getByRole('radio', { name: /파피몬/ }).check();
  await alternative.getByRole('button', { name: '다음' }).click();
  await alternative.getByRole('button', { name: '확정하고 시작' }).click();
  const alternativeDialogue = alternative.getByRole('region', { name: '대화' });
  await alternativeDialogue.waitFor();
  await alternativeDialogue.locator('[aria-label*="우정검수"]').waitFor();
  for (let step = 0; step < 6 && !await alternativeDialogue.locator('[data-portrait-role="player"]').count(); step++)
    await alternativeDialogue.getByRole('button').first().click();
  assert.equal(await alternativeDialogue.locator('[data-portrait-role="player"]').count(), 1);
  await alternative.screenshot({ path: resolve(evidence, 'day-14-friendship-role.png') });
  assert.deepEqual(errors, []);
  console.log('Day 14 Chrome: snow → mid-camp restore → locked exit → aurora investigation → rift crossing → arrival → forest restore; Gabumon role replacement; no page errors');
} finally {
  await browser?.close();
  await server.close();
}
