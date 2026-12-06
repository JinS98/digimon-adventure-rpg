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
  await page.getByRole('button', { name: '새 게임' }).click();
  await page.getByRole('button', { name: '선택' }).first().click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('진화검수');
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('radio', { name: /아구몬/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  const dialogue = page.getByRole('region', { name: '대화' });
  await dialogue.waitFor();
  await enterFirstField(page);
  await page.getByText('진화검수 · 디지털 월드').waitFor();
  await hold(page, 'ArrowRight', 550);
  await page.getByText('진화검수 · 숲').waitFor();
  await hold(page, 'ArrowRight', 4000);
  await seekEncounter(page);
  const hud = page.getByLabel('전투 상태');
  await hud.waitFor();
  await hold(page, 'f', 80);
  assert.equal(await hud.getByText(/그레이몬 · Lv/).count(), 0, 'locked evolution rejected');
  await page.screenshot({ path: resolve(evidence, 'day-12-locked-rejection.png') });
  const result = page.getByRole('region', { name: '전투 결과' });
  for (let attack = 0; attack < 28 && !await result.isVisible(); attack++) {
    await page.mouse.move(1050, 360);
    await page.mouse.down({ button: 'right' });
    await page.waitForTimeout(80);
    await page.mouse.up({ button: 'right' });
    await page.waitForTimeout(350);
  }
  await result.getByRole('heading', { name: '승리' }).waitFor({ timeout: 5000 });
  await result.getByRole('button', { name: '필드 복귀' }).click();
  await page.getByText('진화검수 · 숲').waitFor();
  // Day 15 moved the first unlock to the boss crisis. Keep this Day 12 animation
  // regression on a valid pre-Day-15 save that already owns Greymon.
  await page.waitForTimeout(400);
  await page.evaluate(async () => {
    const [{ openSaveDatabase, putSaveSlot }, { loadSave, saveSnapshot }, { saveProgress }] = await Promise.all([
      import('/src/storage/indexedDbSaveStorage.ts'), import('/src/storage/saveDataStorage.ts'),
      import('/src/storage/progressStorage.ts'),
    ]);
    const save = loadSave(localStorage);
    if (!save) throw new Error('Missing Day 12 save');
    save.progress.player.unlockedForms = ['agumon', 'greymon'];
    saveProgress(localStorage, save.progress);
    saveSnapshot(localStorage, save);
    const database = await openSaveDatabase();
    try { await putSaveSlot(database, 1, save); } finally { database.close(); }
  });
  await page.reload();
  await page.getByRole('button', { name: '이어하기' }).click();
  await page.getByRole('button', { name: '불러오기' }).first().click();
  await page.getByText('진화검수 · 숲').waitFor();
  await hold(page, 'ArrowRight', 4000);
  await seekEncounter(page);
  await hold(page, 'f', 60);
  await page.getByText('진화 중 · 그레이몬').waitFor({ timeout: 3000 });
  await page.screenshot({ path: resolve(evidence, 'day-12-evolution-start.png') });
  await page.waitForTimeout(330);
  await page.screenshot({ path: resolve(evidence, 'day-12-evolution-transform.png') });
  await page.getByText('진화 중 · 그레이몬').waitFor({ state: 'detached', timeout: 4000 });
  await hud.getByText(/그레이몬 · Lv/).waitFor();
  assert(await hud.getByLabel(/1번 메가 플레임/).isVisible());
  await page.screenshot({ path: resolve(evidence, 'day-12-evolution-complete.png') });
  await hold(page, 'g', 60);
  await page.getByText('퇴화 중 · 아구몬').waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: '일시정지' }).click();
  await page.getByRole('dialog', { name: '일시정지' }).waitFor();
  await page.waitForTimeout(1350);
  assert(await page.getByText('퇴화 중 · 아구몬').isVisible(), 'pause freezes transition');
  await page.screenshot({ path: resolve(evidence, 'day-12-paused-transition.png') });
  await page.getByRole('dialog', { name: '일시정지' }).getByRole('button', { name: '게임 재개' }).click();
  await page.getByText('퇴화 중 · 아구몬').waitFor({ state: 'detached', timeout: 4000 });
  await hud.getByText(/아구몬 · Lv/).waitFor();
  await page.screenshot({ path: resolve(evidence, 'day-12-devolution-complete.png') });
  await hold(page, 'f', 60);
  await page.getByText('진화 중 · 그레이몬').waitFor();
  await page.getByRole('button', { name: '도주' }).click();
  await hud.waitFor({ state: 'detached' });
  await page.waitForTimeout(500);
  await page.reload();
  await page.getByRole('button', { name: '이어하기' }).click();
  await page.getByRole('button', { name: '불러오기' }).first().click();
  const identity = page.locator('.game-identity span');
  await identity.waitFor({ timeout: 8000 });
  await page.waitForFunction(() => !document.querySelector('.game-identity span')?.textContent?.includes('이동 중'));
  const map = await identity.innerText();
  if (map.includes('여름 캠프')) {
    await hold(page, 'ArrowUp', 3800);
    await page.getByText('진화검수 · 디지털 월드').waitFor();
  }
  if (!map.includes('숲')) {
    await hold(page, 'ArrowRight', 550);
    await page.getByText('진화검수 · 숲').waitFor();
  }
  await hold(page, 'ArrowRight', 4000);
  await seekEncounter(page);
  await hud.getByText(/그레이몬 · Lv/).waitFor();
  await page.screenshot({ path: resolve(evidence, 'day-12-save-restore.png') });
  assert.deepEqual(errors, [], 'browser page errors');
  console.log('Day 12 Chrome: locked input, legacy unlock restore, evolution, devolution, pause, flee, reload restore; 0 page errors');
} finally {
  await browser?.close();
  await server.close();
}
