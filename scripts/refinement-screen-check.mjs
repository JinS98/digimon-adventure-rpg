import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const evidence = resolve('docs/refinement/evidence');
await mkdir(evidence, { recursive: true });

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
  await page.getByRole('button', { name: '게임 시작' }).waitFor();
  await assertViewport('title 1280');
  await page.screenshot({ path: resolve(evidence, 'day-02-title-1280.png') });
  await page.setViewportSize({ width: 1920, height: 1080 });
  await assertViewport('title 1920');
  await page.screenshot({ path: resolve(evidence, 'day-02-title-1920.png') });
  await page.setViewportSize({ width: 1280, height: 720 });

  await page.getByRole('button', { name: '게임 시작' }).click();
  await page.getByRole('region', { name: '저장 슬롯 선택' }).waitFor();
  await page.getByRole('button', { name: '타이틀로' }).click();
  await page.getByRole('region', { name: '타이틀 화면' }).waitFor();
  await page.getByRole('button', { name: '게임 시작' }).click();
  await page.getByRole('button', { name: '새 게임', exact: true }).first().click();
  await page.getByRole('region', { name: '새 게임 설정' }).waitFor();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox').fill('검수자');
  await page.getByRole('button', { name: '다음' }).click();
  assert(await page.getByRole('radio', { name: /아구몬/ }).isChecked());
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  await page.getByRole('region', { name: '게임 화면' }).waitFor();
  await page.locator('canvas').waitFor();
  await assertViewport('game 1280');
  await page.screenshot({ path: resolve(evidence, 'day-02-game-1280.png') });

  await page.getByRole('button', { name: '모험 메뉴' }).click();
  await page.getByRole('dialog', { name: '모험 메뉴' }).waitFor();
  await page.getByRole('button', { name: '설정', exact: true }).click();
  await page.getByRole('group', { name: '오디오 설정' }).waitFor();
  await page.screenshot({ path: resolve(evidence, 'day-02-menu-1280.png') });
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
  await page.screenshot({ path: resolve(evidence, 'day-02-game-1920.png') });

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
  console.log('camp exit → sample field passed');
  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(350);
  await page.keyboard.up('ArrowDown');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(2600);
  await page.keyboard.up('ArrowRight');
  await page.getByRole('button', { name: '도주' }).waitFor({ timeout: 5000 });
  await page.screenshot({ path: resolve(evidence, 'day-01-battle-1280.png') });
  console.log('field encounter → battle scene passed');
  const battleResult = page.getByRole('region', { name: '전투 결과' });
  for (let attack = 0; attack < 18 && !await battleResult.isVisible(); attack += 1) {
    await page.mouse.move(1050, 360);
    await page.mouse.down({ button: 'right' });
    await page.waitForTimeout(80);
    await page.mouse.up({ button: 'right' });
    await page.waitForTimeout(400);
  }
  await page.screenshot({ path: resolve(evidence, 'day-01-battle-after-attacks.png') });
  await battleResult.waitFor({ timeout: 3000 });
  assert(await battleResult.getByRole('heading', { name: '승리' }).isVisible(), 'roamer victory');
  await page.screenshot({ path: resolve(evidence, 'day-01-battle-result-1280.png') });
  await battleResult.getByRole('button', { name: '필드 복귀' }).click();
  await battleResult.waitFor({ state: 'hidden' });
  await page.reload();
  await page.getByRole('button', { name: '게임 시작' }).click();
  await page.getByRole('button', { name: '불러오기' }).first().click();
  await page.getByRole('region', { name: '게임 화면' }).waitFor();
  await page.getByText('검수자 · 디지털 월드').waitFor();
  await page.getByText('Lv2', { exact: false }).first().waitFor();
  console.log('victory → field return → reload → save slot restore passed');
  assert.deepEqual(errors, [], `browser exceptions: ${errors.join('; ')}`);
  console.log('screen flow: title → new Agumon game → camp → field → battle victory → save restore passed');
} finally {
  await browser?.close();
  await server.close();
}
