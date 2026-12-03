import assert from 'node:assert/strict';
import { access, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { PNG } from 'pngjs';

const evidence = resolve('docs/refinement/evidence');
await mkdir(evidence, { recursive: true });
const captureIfMissing = async (page, name) => {
  const path = resolve(evidence, name);
  try { await access(path); } catch { await page.screenshot({ path }); }
};
const saveIfMissing = async (name, bytes) => {
  const path = resolve(evidence, name);
  try { await access(path); } catch { await writeFile(path, bytes); }
};

const server = await createServer({ server: { host: '127.0.0.1', port: 0, strictPort: false } });
let browser;
try {
  await server.listen();
  const address = server.httpServer.address();
  assert(address && typeof address !== 'string');
  const baseUrl = `http://127.0.0.1:${address.port}/`;
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-gpu'] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  const assertViewport = async (label) => {
    const metrics = await page.evaluate(() => {
      const screen = document.querySelector('.screen-frame');
      const rect = screen?.getBoundingClientRect();
      return { viewportWidth: innerWidth, viewportHeight: innerHeight,
        documentWidth: document.documentElement.scrollWidth,
        documentHeight: document.documentElement.scrollHeight,
        screenWidth: rect?.width, screenHeight: rect?.height };
    });
    assert(metrics.documentWidth <= metrics.viewportWidth + 1, `${label}: horizontal document scroll`);
    assert(metrics.documentHeight <= metrics.viewportHeight + 1, `${label}: vertical document scroll`);
    assert.equal(metrics.screenWidth, metrics.viewportWidth, `${label}: screen width`);
    assert.equal(metrics.screenHeight, metrics.viewportHeight, `${label}: screen height`);
    console.log(`${label}: ${metrics.viewportWidth}×${metrics.viewportHeight}, no document scroll`);
  };

  await page.goto(baseUrl);
  await page.getByRole('button', { name: '새 게임' }).waitFor();
  await assertViewport('title 1280');
  await captureIfMissing(page, 'day-03-title-1280.png');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await assertViewport('title 1920');
  await captureIfMissing(page, 'day-03-title-1920.png');
  await page.setViewportSize({ width: 1280, height: 720 });

  await page.getByRole('button', { name: '이어하기' }).click();
  await page.getByRole('region', { name: '저장 슬롯 선택' }).waitFor();
  await page.getByText('이어할 저장 슬롯이 없습니다.').waitFor();
  await page.getByRole('button', { name: '타이틀로' }).click();
  await page.getByRole('region', { name: '타이틀 화면' }).waitFor();
  await page.getByRole('button', { name: '새 게임' }).click();
  await page.getByRole('button', { name: '선택' }).first().waitFor();
  await captureIfMissing(page, 'day-03-slots-1280.png');
  await page.getByRole('button', { name: '선택' }).first().click();
  await page.getByRole('region', { name: '새 게임 설정' }).waitFor();
  await page.getByRole('button', { name: '슬롯으로' }).click();
  await page.getByRole('region', { name: '저장 슬롯 선택' }).waitFor();
  await page.getByRole('button', { name: '선택' }).first().click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('123');
  assert(await page.getByRole('button', { name: '다음' }).isDisabled(), 'invalid name blocks next step');
  await page.getByRole('button', { name: '뒤로' }).click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox').fill('검수자');
  await captureIfMissing(page, 'day-03-name-1280.png');
  await page.getByRole('button', { name: '다음' }).click();
  assert.equal(await page.getByRole('radio', { name: /몬/ }).count(), 8, 'eight partner choices');
  await captureIfMissing(page, 'day-03-partners-1280.png');
  for (const partnerName of ['파피몬', '피요몬', '텐타몬', '팔몬', '쉬라몬', '파닥몬', '가트몬']) {
    const choice = page.getByRole('radio', { name: new RegExp(partnerName) });
    await choice.check();
    assert(await choice.isChecked(), `${partnerName} can be selected`);
  }
  await page.getByRole('radio', { name: /아구몬/ }).check();
  assert(await page.getByRole('radio', { name: /아구몬/ }).isChecked());
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByText('검수자 님이 태일의 용기 역할을 맡습니다.').waitFor();
  await captureIfMissing(page, 'day-03-confirm-1280.png');
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  await page.getByRole('region', { name: '게임 화면' }).waitFor();
  await page.locator('canvas').waitFor();
  await page.getByRole('region', { name: '대화' }).getByText('검수자').waitFor();
  await captureIfMissing(page, 'day-04-camp-1280.png');
  const profile = await page.evaluate(() => JSON.parse(localStorage.getItem('digimon-adventure-save') ?? 'null')?.playerProfile);
  assert.equal(profile.name, '검수자');
  assert.equal(profile.partnerDigimonId, 'agumon');
  assert.equal(profile.replacedCharacterId, 'taichi');
  assert.equal(profile.storyRoleId, 'courage');
  await assertViewport('game 1280');
  await captureIfMissing(page, 'day-03-game-1280.png');

  await page.reload();
  await page.getByRole('button', { name: '새 게임' }).click();
  await page.getByRole('button', { name: '덮어쓰기' }).first().click();
  await page.getByRole('group', { name: '슬롯 1 덮어쓰기 확인' }).getByRole('button', { name: '취소' }).click();
  await page.getByRole('button', { name: '타이틀로' }).click();
  await page.getByRole('button', { name: '이어하기' }).click();
  await page.getByText('검수자 · 아구몬').waitFor();
  await page.getByRole('button', { name: '불러오기' }).first().click();
  await page.getByRole('region', { name: '게임 화면' }).waitFor();

  await page.getByRole('button', { name: '모험 메뉴' }).click();
  await page.getByRole('dialog', { name: '모험 메뉴' }).waitFor();
  await page.getByRole('button', { name: '설정', exact: true }).click();
  await page.getByRole('group', { name: '오디오 설정' }).waitFor();
  await captureIfMissing(page, 'day-03-menu-1280.png');
  await assertViewport('menu 1280');
  await page.keyboard.press('Escape');
  await page.getByRole('dialog', { name: '모험 메뉴' }).waitFor({ state: 'hidden' });
  await page.keyboard.press('i');
  await page.getByRole('dialog', { name: '모험 메뉴' }).waitFor();
  await page.getByRole('heading', { name: '인벤토리' }).waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('dialog', { name: '모험 메뉴' }).waitFor({ state: 'hidden' });
  await page.keyboard.press('m');
  await page.getByRole('dialog', { name: '모험 메뉴' }).waitFor();
  await page.getByRole('heading', { name: '월드맵' }).waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('dialog', { name: '모험 메뉴' }).waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: '일시정지' }).click();
  const pauseDialog = page.getByRole('dialog', { name: '일시정지' });
  await pauseDialog.waitFor();
  await pauseDialog.getByRole('button', { name: '게임 재개' }).click();
  await pauseDialog.waitFor({ state: 'hidden' });

  await page.getByRole('button', { name: '개발자 정보' }).click();
  await page.getByRole('complementary', { name: '개발자 정보' }).waitFor();
  await page.getByRole('button', { name: '개발자 정보' }).click();
  await page.getByRole('complementary', { name: '개발자 정보' }).waitFor({ state: 'hidden' });

  await page.setViewportSize({ width: 1920, height: 1080 });
  await assertViewport('game 1920');
  await captureIfMissing(page, 'day-03-game-1920.png');

  await page.setViewportSize({ width: 1280, height: 720 });
  const dialogue = page.getByRole('region', { name: '대화' });
  await dialogue.waitFor();
  let completedDialogues = 0;
  for (let step = 0; step < 100 && await dialogue.isVisible(); step += 1) {
    const button = dialogue.getByRole('button').first();
    const label = await button.innerText();
    await button.click();
    if (label === '대화 종료') completedDialogues += 1;
  }
  assert.equal(completedDialogues, 3, 'camp prologue should complete three beats');
  console.log('camp prologue: three dialogues completed');
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(3800);
  await page.keyboard.up('ArrowUp');
  await page.getByText('검수자 · 디지털 월드').waitFor({ timeout: 4000 });
  const fieldBefore = await page.screenshot();
  await saveIfMissing('day-04-field-1280.png', fieldBefore);
  await page.waitForTimeout(350);
  const fieldAfter = await page.screenshot();
  await saveIfMissing('day-04-field-water-next-1280.png', fieldAfter);
  const beforeWater = PNG.sync.read(fieldBefore);
  const afterWater = PNG.sync.read(fieldAfter);
  let changedWaterPixels = 0;
  for (let y = 200; y < 320; y += 1) for (let x = 100; x < 400; x += 1) {
    const offset = (y * beforeWater.width + x) * 4;
    if (beforeWater.data[offset] !== afterWater.data[offset]
      || beforeWater.data[offset + 1] !== afterWater.data[offset + 1]
      || beforeWater.data[offset + 2] !== afterWater.data[offset + 2]) changedWaterPixels += 1;
  }
  assert(changedWaterPixels > 500, 'water visual frames should change in the field');
  console.log(`field water animation: ${changedWaterPixels} changed screenshot pixels`);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await captureIfMissing(page, 'day-04-field-1920.png');
  await page.setViewportSize({ width: 1280, height: 720 });
  console.log('camp exit → sample field passed');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(550);
  await page.keyboard.up('ArrowRight');
  await page.getByText('검수자 · 숲').waitFor({ timeout: 4000 });
  await assertViewport('forest entry 1280');
  await page.screenshot({ path: resolve(evidence, 'day-05-forest-entry-1280.png') });
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(1800);
  await page.keyboard.up('ArrowRight');
  await page.screenshot({ path: resolve(evidence, 'day-05-forest-trail-1280.png') });
  await page.setViewportSize({ width: 1920, height: 1080 });
  await assertViewport('forest trail 1920');
  await page.screenshot({ path: resolve(evidence, 'day-05-forest-trail-1920.png') });
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(2000);
  await page.keyboard.up('ArrowDown');
  await page.screenshot({ path: resolve(evidence, 'day-05-forest-water-bank-1280.png') });
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(2000);
  await page.keyboard.up('ArrowUp');
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(2600);
  await page.keyboard.up('ArrowLeft');
  await page.getByText('검수자 · 디지털 월드').waitFor({ timeout: 4000 });
  console.log('field → forest pond/trail → field return passed');
  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(350);
  await page.keyboard.up('ArrowDown');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(2600);
  await page.keyboard.up('ArrowRight');
  await page.getByRole('button', { name: '도주' }).waitFor({ timeout: 5000 });
  console.log('field encounter → battle scene passed');
  const battleResult = page.getByRole('region', { name: '전투 결과' });
  for (let attack = 0; attack < 18 && !await battleResult.isVisible(); attack += 1) {
    await page.mouse.move(1050, 360);
    await page.mouse.down({ button: 'right' });
    await page.waitForTimeout(80);
    await page.mouse.up({ button: 'right' });
    await page.waitForTimeout(400);
  }
  await battleResult.waitFor({ timeout: 3000 });
  assert(await battleResult.getByRole('heading', { name: '승리' }).isVisible(), 'roamer victory');
  await battleResult.getByRole('button', { name: '필드 복귀' }).click();
  await battleResult.waitFor({ state: 'hidden' });
  await page.reload();
  await page.getByRole('button', { name: '이어하기' }).click();
  await page.getByRole('button', { name: '불러오기' }).first().click();
  await page.getByRole('region', { name: '게임 화면' }).waitFor();
  await page.getByText('검수자 · 디지털 월드').waitFor();
  await page.getByText('Lv2', { exact: false }).first().waitFor();
  console.log('victory → field return → reload → save slot restore passed');

  await page.reload();
  await page.getByRole('button', { name: '새 게임' }).click();
  await page.getByRole('button', { name: '덮어쓰기' }).first().click();
  await page.getByRole('group', { name: '슬롯 1 덮어쓰기 확인' }).getByRole('button', { name: '계속' }).click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('새검수자');
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('radio', { name: /파피몬/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  await page.getByRole('region', { name: '게임 화면' }).waitFor();
  const replacedProfile = await page.evaluate(() => JSON.parse(localStorage.getItem('digimon-adventure-save') ?? 'null')?.playerProfile);
  assert.equal(replacedProfile.name, '새검수자');
  assert.equal(replacedProfile.partnerDigimonId, 'gabumon');
  assert.equal(replacedProfile.replacedCharacterId, 'yamato');
  assert.equal(replacedProfile.storyRoleId, 'friendship');
  await page.reload();
  await page.getByRole('button', { name: '이어하기' }).click();
  await page.getByText('새검수자 · 파피몬').waitFor();
  await page.getByRole('button', { name: '불러오기' }).first().click();
  await page.getByText('새검수자 · 여름 캠프').waitFor();
  console.log('confirmed slot overwrite → new partner role → continue passed');

  const blockedContext = await browser.newContext();
  await blockedContext.addInitScript(() => Object.defineProperty(window, 'indexedDB', { value: undefined }));
  const blockedPage = await blockedContext.newPage();
  await blockedPage.goto(baseUrl);
  await blockedPage.getByRole('button', { name: '새 게임' }).click();
  await blockedPage.getByRole('alert').getByText('저장소를 열 수 없습니다.').waitFor();
  await blockedContext.close();
  console.log('unavailable save storage → visible error passed');
  assert.deepEqual(errors, [], `browser exceptions: ${errors.join('; ')}`);
  console.log('screen flow: creation, camp, battle, restore, overwrite, storage error passed');
} finally {
  await browser?.close();
  await server.close();
}
