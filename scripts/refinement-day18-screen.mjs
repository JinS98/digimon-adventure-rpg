import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const evidence = resolve('docs/refinement/evidence');
await mkdir(evidence, { recursive: true });
const server = await createServer({ server: { host: '127.0.0.1', port: 0, strictPort: false } });
let browser;
const metrics = { viewportRuns: [], fullscreenSupported: false, fullscreenPassed: false, focusTrapPassed: false };
try {
  await server.listen();
  const address = server.httpServer.address();
  assert(address && typeof address !== 'string');
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-gpu'] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  const noPageOverflow = async (label) => {
    const result = await page.evaluate(() => ({
      viewportWidth: innerWidth,
      viewportHeight: innerHeight,
      documentWidth: document.documentElement.scrollWidth,
      documentHeight: document.documentElement.scrollHeight,
    }));
    assert(result.documentWidth <= result.viewportWidth + 1, `${label}: horizontal overflow`);
    assert(result.documentHeight <= result.viewportHeight + 1, `${label}: vertical overflow`);
    metrics.viewportRuns.push({ label, ...result });
  };
  const waitForCanvas = async (width, height) => page.waitForFunction(([expectedWidth, expectedHeight]) => {
    const rect = document.querySelector('.game canvas')?.getBoundingClientRect();
    return rect && Math.abs(rect.width - expectedWidth) < 2 && Math.abs(rect.height - expectedHeight) < 2;
  }, [width, height], { timeout: 5000 });
  const canvasSize = async () => page.locator('.game canvas').evaluate((canvas) => {
    const rect = canvas.getBoundingClientRect();
    return { width: Math.round(rect.width), height: Math.round(rect.height) };
  });

  const navigationStart = Date.now();
  await page.goto(`http://127.0.0.1:${address.port}/`);
  await page.getByRole('button', { name: '새 게임' }).waitFor();
  metrics.firstInteractiveMs = Date.now() - navigationStart;
  await page.screenshot({ path: resolve(evidence, 'day-18-title-1280.png') });
  await noPageOverflow('title 1280×720');

  await page.getByRole('button', { name: '새 게임' }).click();
  await page.getByRole('button', { name: '선택' }).first().click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('검수자');
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  await page.getByRole('region', { name: '게임 화면' }).waitFor();
  await page.locator('.game canvas').waitFor();
  await page.getByRole('region', { name: '대화' }).waitFor();
  await noPageOverflow('game 1280×720');
  assert.deepEqual(await canvasSize(), { width: 1280, height: 720 }, 'automatic mode should use integer 2× at 720p');

  const menuButton = page.getByRole('button', { name: '모험 메뉴' });
  await menuButton.focus();
  await page.keyboard.press('Enter');
  const menu = page.getByRole('dialog', { name: '모험 메뉴' });
  await menu.waitFor();
  for (let tab = 0; tab < 6; tab++) await page.keyboard.press('Tab');
  const focusedLabel = await page.evaluate(() => document.activeElement?.textContent?.trim());
  assert.equal(focusedLabel, '설정', 'keyboard tab order should reach the settings tab');
  await page.keyboard.press('Enter');
  await page.getByRole('group', { name: '화면' }).waitFor();
  metrics.focusTrapPassed = await menu.evaluate((element) => element.contains(document.activeElement));
  assert(metrics.focusTrapPassed, 'keyboard focus should remain inside the game menu');
  await page.screenshot({ path: resolve(evidence, 'day-18-display-settings-1280.png') });
  await noPageOverflow('settings 1280×720');

  const scaleSelect = page.getByLabel('화면 출력 배율');
  await scaleSelect.selectOption('1x');
  await waitForCanvas(640, 360);
  assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem('digimon-adventure-rpg.settings')))
    .pixelScaleMode, '1x', 'selected display scale should persist');
  await page.keyboard.press('Escape');
  await menu.waitFor({ state: 'hidden' });

  await page.setViewportSize({ width: 1920, height: 1080 });
  await noPageOverflow('game 1920×1080');
  await menuButton.click();
  await page.getByRole('dialog', { name: '모험 메뉴' }).getByRole('button', { name: '설정' }).click();
  await scaleSelect.selectOption('3x');
  await waitForCanvas(1920, 1080);
  await page.screenshot({ path: resolve(evidence, 'day-18-display-settings-1920.png') });

  await page.setViewportSize({ width: 1024, height: 768 });
  await noPageOverflow('game 1024×768');
  await scaleSelect.selectOption('fit');
  await waitForCanvas(1024, 576);
  await page.screenshot({ path: resolve(evidence, 'day-18-display-fit-1024.png') });

  metrics.fullscreenSupported = await page.evaluate(() => document.fullscreenEnabled);
  const fullscreenButton = page.getByRole('button', { name: '전체 화면으로 전환' });
  if (metrics.fullscreenSupported) {
    await fullscreenButton.click();
    await page.waitForFunction(() => document.fullscreenElement?.classList.contains('game-screen'));
    metrics.fullscreenPassed = true;
    await page.screenshot({ path: resolve(evidence, 'day-18-fullscreen.png') });
    await page.getByRole('button', { name: '창 모드로 돌아가기' }).click();
    await page.waitForFunction(() => document.fullscreenElement === null);
  } else {
    assert(await fullscreenButton.isDisabled(), 'unsupported browser must explain through disabled control/status');
  }

  const load = await page.evaluate(() => {
    const entry = performance.getEntriesByType('navigation')[0];
    return entry ? { domContentLoadedMs: Math.round(entry.domContentLoadedEventEnd),
      loadEventMs: Math.round(entry.loadEventEnd), transferSize: entry.transferSize } : null;
  });
  const animationFrames = await page.evaluate(() => new Promise((resolveFrame) => {
    const started = performance.now();
    let frames = 0;
    const sample = (now) => {
      frames += 1;
      if (now - started >= 1000) resolveFrame({ durationMs: Math.round(now - started), frames });
      else requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  }));
  assert.deepEqual(errors, [], 'page should not produce uncaught exceptions');
  metrics.navigation = load;
  metrics.animationFrameSample = animationFrames;
  metrics.pageErrors = errors;
  await writeFile(resolve(evidence, 'day-18-session.json'), `${JSON.stringify(metrics, null, 2)}\n`);
  console.log(`Day 18 screen: title/game at 1280×720 and 1920×1080; 1×/3×/fit sizing; keyboard settings and focus; fullscreen=${metrics.fullscreenPassed}; load=${load?.loadEventMs}ms; frames=${animationFrames.frames}/s; errors=0`);
} finally {
  await browser?.close();
  await server.close();
}
