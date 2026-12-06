import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { enterFirstField, finishStoryDialogue, holdWorldKey } from './prologue-screen-route.mjs';

const evidence = resolve('docs/refinement/evidence');
await mkdir(evidence, { recursive: true });
const server = await createServer({ server: { host: '127.0.0.1', port: 0 } });
let browser;
const progress = (page) => page.evaluate(() => JSON.parse(
  localStorage.getItem('digimon-adventure-progress') ?? '{}'));

async function hookScenes(page) {
  await page.evaluate(async () => {
    const [{ PrototypeScene }, { BattleScene }] = await Promise.all([
      import('/src/game/scenes/PrototypeScene.ts'), import('/src/game/scenes/BattleScene.ts'),
    ]);
    const createField = PrototypeScene.prototype.create;
    PrototypeScene.prototype.create = function (...args) {
      window.day16Field = this;
      return createField.apply(this, args);
    };
    const createBattle = BattleScene.prototype.create;
    BattleScene.prototype.create = function (...args) {
      window.day16Battle = this;
      return createBattle.apply(this, args);
    };
  });
}

async function waitForSaved(page, predicate) {
  await page.waitForFunction(async (expected) => {
    const { openSaveDatabase, getSaveSlot } = await import('/src/storage/indexedDbSaveStorage.ts');
    const database = await openSaveDatabase();
    try {
      const slot = await getSaveSlot(database, 1);
      if (!slot) return false;
      return expected.flags.every((flag) => slot.progress.flags.includes(flag))
        && (!expected.form || slot.progress.player.currentForm === expected.form)
        && (!expected.checkpoint || slot.progress.checkpointId === expected.checkpoint);
    } finally { database.close(); }
  }, predicate, { timeout: 15000 });
}

async function restore(page, expected) {
  await waitForSaved(page, expected);
  await page.reload();
  await hookScenes(page);
  await page.getByRole('button', { name: '이어하기' }).click();
  await page.getByRole('button', { name: '불러오기' }).first().click();
  await page.waitForFunction(() => window.day16Field?.actor &&
    !document.querySelector('.game-identity')?.textContent?.includes('이동 중'));
  const saved = await progress(page);
  for (const flag of expected.flags) assert(saved.flags.includes(flag), `lost flag ${flag}`);
  if (expected.form) assert.equal(saved.player.currentForm, expected.form);
  if (expected.checkpoint) assert.equal(saved.checkpointId, expected.checkpoint);
}

async function aimAtEnemy(page) {
  const target = await page.evaluate(() => {
    const battle = window.day16Battle;
    const rect = document.querySelector('canvas').getBoundingClientRect();
    return { x: rect.left + battle.enemy.x / 640 * rect.width,
      y: rect.top + battle.enemy.y / 360 * rect.height };
  });
  await page.mouse.move(target.x, target.y);
}

async function attackUntil(page, done, limit = 45) {
  for (let step = 0; step < limit && !await done(); step++) {
    await aimAtEnemy(page);
    await holdWorldKey(page, step % 3 === 0 ? 'q' : 'r', 90);
    await page.mouse.down({ button: 'right' });
    await page.waitForTimeout(75);
    await page.mouse.up({ button: 'right' });
    await page.waitForTimeout(280);
    if (await page.getByRole('heading', { name: '패배' }).count())
      throw new Error('Player fell before reaching the required battle step');
  }
  assert(await done(), 'battle did not reach the required step');
}

async function seekRoamer(page, fromEntry = true) {
  const flee = page.getByRole('button', { name: '도주' });
  if (fromEntry) await holdWorldKey(page, 'ArrowRight', 4000);
  for (let step = 0; step < 20 && !await flee.isVisible(); step++) {
    const offset = await page.evaluate(() => {
      const scene = window.day16Field;
      const roamer = scene.monsters.find((monster) => monster.id === 'roamer-001');
      return { x: roamer.patrol.x - scene.actor.x, y: roamer.y - scene.actor.y };
    });
    const vertical = Math.abs(offset.y) > 18;
    const distance = vertical ? offset.y : offset.x;
    await holdWorldKey(page, vertical ? distance > 0 ? 'ArrowDown' : 'ArrowUp'
      : distance > 0 ? 'ArrowRight' : 'ArrowLeft',
    Math.max(150, Math.min(650, Math.abs(distance) / 130 * 1000)));
  }
  if (!await flee.isVisible()) console.error('Roamer route position', await page.evaluate(() => ({
    map: window.day16Field.mapId,
    player: { x: window.day16Field.actor.x, y: window.day16Field.actor.y },
    roamer: window.day16Field.monsters.find((monster) => monster.id === 'roamer-001')?.patrol,
    cooldowns: [...window.day16Field.encounterCooldowns],
  })));
  await flee.waitFor({ timeout: 4000 });
  assert.equal(await page.evaluate(() => window.day16Battle.context.encounterId), 'roamer-001');
}

async function seekBoss(page) {
  const flee = page.getByRole('button', { name: '도주' });
  const route = [
    ['ArrowDown', 270], ['ArrowRight', 4000], ['ArrowRight', 3100],
    ['ArrowDown', 700], ['ArrowRight', 320], ['ArrowDown', 700],
  ];
  for (const [key, duration] of route) {
    if (await flee.isVisible()) break;
    await holdWorldKey(page, key, duration);
  }
  for (let step = 0; step < 16 && !await flee.isVisible(); step++) {
    const offset = await page.evaluate(() => {
      const scene = window.day16Field;
      const boss = scene.monsters.find((monster) => monster.id === 'boss-001');
      return { x: boss.patrol.x - scene.actor.x, y: boss.y - scene.actor.y };
    });
    const horizontal = Math.abs(offset.x) > 16;
    const distance = horizontal ? offset.x : offset.y;
    await holdWorldKey(page, horizontal ? distance > 0 ? 'ArrowRight' : 'ArrowLeft'
      : distance > 0 ? 'ArrowDown' : 'ArrowUp',
    Math.max(110, Math.min(350, Math.abs(distance) / 130 * 1000)));
  }
  if (!await flee.isVisible()) {
    console.error('Boss route position', await page.evaluate(() => ({
      player: { x: window.day16Field.actor.x, y: window.day16Field.actor.y },
      boss: window.day16Field.monsters.find((monster) => monster.id === 'boss-001')?.patrol,
    })));
  }
  await flee.waitFor({ timeout: 4000 });
  assert.equal(await page.evaluate(() => window.day16Battle.context.encounterId), 'boss-001');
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
  await hookScenes(page);
  await page.getByRole('button', { name: '새 게임' }).click();
  await page.getByRole('button', { name: '선택' }).first().click();
  await page.getByRole('radio', { name: /어드벤처 \(쉬움\)/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('숲검수');
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('radio', { name: /아구몬/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  await page.getByRole('region', { name: '대화' }).waitFor();
  await enterFirstField(page);
  await page.getByText('숲검수 · 디지털 월드').waitFor();
  await holdWorldKey(page, 'ArrowDown', 170);
  await holdWorldKey(page, 't', 140);
  if (!await page.getByRole('region', { name: '대화' }).isVisible()) {
    await page.waitForTimeout(100);
    await holdWorldKey(page, 't', 140);
  }
  await finishStoryDialogue(page);
  assert((await progress(page)).joinedRoleIds.includes('friendship'));
  await page.screenshot({ path: resolve(evidence, 'day-16-npc-before-battle.png') });
  await restore(page, { flags: ['companion-met:friendship'], checkpoint: 'field-camp' });
  await holdWorldKey(page, 'ArrowRight', 550);
  await page.getByText('숲검수 · 숲').waitFor();
  assert((await progress(page)).flags.includes('grove-survey-complete'));
  await page.screenshot({ path: resolve(evidence, 'day-16-forest-entry.png') });
  await restore(page, { flags: ['grove-survey-complete', 'companion-met:friendship'],
    checkpoint: 'grove-entry' });
  await seekRoamer(page);
  await page.screenshot({ path: resolve(evidence, 'day-16-roamer-entry.png') });
  await restore(page, { flags: ['grove-survey-complete', 'companion-met:friendship'],
    checkpoint: 'grove-entry' });
  await seekRoamer(page);
  await attackUntil(page, async () => Boolean(await page.getByRole('heading', { name: '승리' }).count()));
  await page.getByText('퀘스트 완료 · 첫 만남').waitFor();
  const firstResult = await progress(page);
  assert(firstResult.flags.includes('first-contact-complete'));
  assert(firstResult.flags.includes('friendship-patrol-complete'));
  await page.screenshot({ path: resolve(evidence, 'day-16-roamer-quest-result.png') });
  await page.getByRole('button', { name: '필드 복귀' }).click();
  await page.waitForFunction(() => window.day16Field?.monsters?.find((monster) =>
    monster.id === 'boss-001')?.sprite.visible === true);
  await page.getByRole('button', { name: '모험 메뉴' }).click();
  const tracker = page.getByRole('region', { name: '퀘스트 추적' });
  await tracker.getByText('숲의 위기').waitFor();
  assert((await tracker.locator('[data-quest-id="first-contact"]').innerText()).includes('완료'));
  await page.screenshot({ path: resolve(evidence, 'day-16-quest-tracker.png') });
  await page.getByRole('button', { name: '모험 메뉴 닫기' }).click();
  await seekRoamer(page, false);
  await attackUntil(page, async () => Boolean(await page.getByRole('heading', { name: '승리' }).count()));
  await page.getByText('이미 받은 전투 보상입니다.').waitFor();
  assert.equal((await progress(page)).experience, firstResult.experience);
  await page.screenshot({ path: resolve(evidence, 'day-16-repeat-roamer.png') });
  await page.getByRole('button', { name: '필드 복귀' }).click();
  await restore(page, { flags: ['first-contact-complete', 'friendship-patrol-complete',
    'grove-survey-complete', 'roamer-defeated'], checkpoint: 'grove-entry' });
  await seekBoss(page);
  await page.screenshot({ path: resolve(evidence, 'day-16-boss-entry.png') });
  await page.getByRole('button', { name: '도주' }).click();
  await page.getByText('숲검수 · 숲').waitFor();
  await restore(page, { flags: ['roamer-defeated', 'grove-survey-complete'],
    checkpoint: 'grove-entry' });
  await seekBoss(page);
  await attackUntil(page, async () => Boolean(await page.getByRole('dialog',
    { name: '동료가 가위 팔 앞에 멈춰 섰다' }).count()), 50);
  await page.getByRole('button', { name: '동료를 지킨다 · 그레이몬 진화' }).click();
  await page.getByText('그레이몬 · Lv2').waitFor();
  await restore(page, { flags: ['courage-crisis-resolved'], form: 'greymon', checkpoint: 'grove-entry' });
  await seekBoss(page);
  await attackUntil(page, async () => Boolean(await page.getByRole('heading', { name: '승리' }).count()), 65);
  await page.getByText('퀘스트 완료 · 숲의 위기').waitFor();
  await page.screenshot({ path: resolve(evidence, 'day-16-boss-quest-result.png') });
  await page.getByRole('button', { name: '필드 복귀' }).click();
  await restore(page, { flags: ['boss-defeated', 'forest-crisis-complete',
    'quest-reward:forest-crisis'], form: 'greymon', checkpoint: 'grove-entry' });
  assert((await progress(page)).claimedBattleIds.includes('boss-001'));
  const completedExperience = (await progress(page)).experience;
  await page.evaluate(async () => {
    const [{ loadSave, saveSnapshot }, { saveProgress },
      { openSaveDatabase, putSaveSlot }] = await Promise.all([
      import('/src/storage/saveDataStorage.ts'), import('/src/storage/progressStorage.ts'),
      import('/src/storage/indexedDbSaveStorage.ts'),
    ]);
    const save = loadSave(localStorage);
    if (!save) throw new Error('Missing complete slot');
    const legacy = { ...save, progress: { ...save.progress,
      experience: save.progress.experience - 30,
      flags: save.progress.flags.filter((flag) => flag !== 'forest-crisis-complete'
        && flag !== 'quest-reward:forest-crisis'),
      questStates: Object.fromEntries(Object.entries(save.progress.questStates)
        .filter(([id]) => id !== 'forest-crisis')) } };
    saveProgress(localStorage, legacy.progress);
    saveSnapshot(localStorage, legacy);
    const database = await openSaveDatabase();
    try { await putSaveSlot(database, 1, legacy); } finally { database.close(); }
  });
  await page.reload();
  await hookScenes(page);
  await page.getByRole('button', { name: '이어하기' }).click();
  await page.getByRole('button', { name: '불러오기' }).first().click();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('digimon-adventure-progress') ?? '{}')
    .flags?.includes('quest-reward:forest-crisis'));
  assert.equal((await progress(page)).experience, completedExperience);
  await page.getByText('숲검수 · 숲').waitFor();
  await page.getByText('게임 불러오는 중...').waitFor({ state: 'hidden' });
  await page.screenshot({ path: resolve(evidence, 'day-16-legacy-migrated.png') });
  assert.deepEqual(errors, []);
  console.log('Day 16 Chrome: new slot → NPC → forest → roamer/quests → repeat reward guard → boss flee/retry → crisis/restore → boss quest/restore → legacy migration; no page errors');
} finally {
  await browser?.close();
  await server.close();
}
