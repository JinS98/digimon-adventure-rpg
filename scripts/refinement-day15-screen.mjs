import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const evidence = resolve('docs/refinement/evidence');
await mkdir(evidence, { recursive: true });
const server = await createServer({ server: { host: '127.0.0.1', port: 0 } });
let browser;

async function seedBossRoute(page, origin, difficulty = 'normal') {
  await page.goto(origin);
  await page.getByRole('button', { name: '새 게임' }).click();
  await page.getByRole('button', { name: '선택' }).first().click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('보스검수');
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('radio', { name: /아구몬/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  await page.getByText('보스검수 · 여름 캠프').waitFor();
  await page.waitForTimeout(500);
  await page.evaluate(async (selectedDifficulty) => {
    const [{ openSaveDatabase, putSaveSlot }, { saveProgress }, { saveSnapshot }, { loadSave }] = await Promise.all([
      import('/src/storage/indexedDbSaveStorage.ts'), import('/src/storage/progressStorage.ts'),
      import('/src/storage/saveDataStorage.ts'), import('/src/storage/saveDataStorage.ts'),
    ]);
    const original = loadSave(localStorage);
    if (!original) throw new Error('New slot missing');
    const progress = { ...original.progress, checkpointId: 'grove-entry', experience: 25,
      flags: ['roamer-defeated', 'grove-survey-complete', 'quest-reward:grove-survey'],
      claimedBattleIds: ['roamer-001'], questStates: { ...original.progress.questStates,
        'grove-survey': { status: 'completed', stepIndex: 1 } } };
    const save = { ...original, playerProfile: { ...original.playerProfile, difficulty: selectedDifficulty }, progress };
    saveProgress(localStorage, progress);
    saveSnapshot(localStorage, save);
    const database = await openSaveDatabase();
    try { await putSaveSlot(database, 1, save); } finally { database.close(); }
  }, difficulty);
  await page.reload();
  await page.evaluate(async () => {
    const [{ PrototypeScene }, { BattleScene }] = await Promise.all([
      import('/src/game/scenes/PrototypeScene.ts'), import('/src/game/scenes/BattleScene.ts'),
    ]);
    const fieldCreate = PrototypeScene.prototype.create;
    PrototypeScene.prototype.create = function (...args) {
      window.day15Field = this;
      return fieldCreate.apply(this, args);
    };
    const battleCreate = BattleScene.prototype.create;
    BattleScene.prototype.create = function (...args) {
      window.day15Battle = this;
      return battleCreate.apply(this, args);
    };
  });
  await page.getByRole('button', { name: '이어하기' }).click();
  await page.getByRole('button', { name: '불러오기' }).first().click();
  await page.getByText('보스검수 · 숲').waitFor();
  await page.waitForFunction(() => window.day15Field?.monsters?.some((monster) =>
    monster.id === 'boss-001' && monster.sprite.visible));
}

async function enterBoss(page) {
  await page.evaluate(() => {
    const scene = window.day15Field;
    const boss = scene.monsters.find((monster) => monster.id === 'boss-001');
    scene.actor.x = boss.patrol.x;
    scene.actor.y = boss.y;
  });
  await page.getByLabel('쿠와가몬 체력').waitFor({ timeout: 7000 });
}

try {
  await server.listen();
  const address = server.httpServer.address();
  assert(address && typeof address !== 'string');
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-gpu'] });
  const origin = `http://127.0.0.1:${address.port}`;
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await seedBossRoute(page, origin);
  await page.evaluate(() => {
    const scene = window.day15Field;
    const boss = scene.monsters.find((monster) => monster.id === 'boss-001');
    scene.actor.x = boss.patrol.x - 85;
    scene.actor.y = boss.y;
  });
  await page.waitForTimeout(180);
  await page.screenshot({ path: resolve(evidence, 'day-15-forest-boss.png') });
  await enterBoss(page);
  assert.equal(await page.getByText('보스 · 1페이즈').count(), 1);
  await page.screenshot({ path: resolve(evidence, 'day-15-boss-arena.png') });
  await page.evaluate(() => window.day15Battle.applyEnemyDamage(45));
  await page.getByRole('dialog', { name: '동료가 가위 팔 앞에 멈춰 섰다' }).waitFor();
  assert.equal(await page.getByText('보스 · 2페이즈').count(), 1);
  await page.screenshot({ path: resolve(evidence, 'day-15-courage-choice.png') });
  await page.getByRole('button', { name: '동료를 지킨다 · 그레이몬 진화' }).click();
  try { await page.getByText('그레이몬 · Lv2').waitFor({ timeout: 8000 }); }
  catch (error) {
    console.error('Evolution diagnostics', await page.evaluate(() => ({
      progress: JSON.parse(localStorage.getItem('digimon-adventure-progress') ?? '{}'),
      battle: { crisisPending: window.day15Battle?.crisisPending,
        visibleForm: window.day15Battle?.visibleForm,
        sequence: Boolean(window.day15Battle?.evolutionSequence),
        phase: window.day15Battle?.bossPhase },
      hud: document.querySelector('.battle-hud')?.textContent,
      message: document.querySelector('.game-debug')?.textContent,
    })), errors);
    await page.screenshot({ path: resolve(evidence, 'day-15-evolution-debug.png') });
    throw error;
  }
  await page.screenshot({ path: resolve(evidence, 'day-15-greymon-boss.png') });
  assert(await page.evaluate(() => {
    const progress = JSON.parse(localStorage.getItem('digimon-adventure-progress'));
    return progress.flags.includes('courage-crisis-resolved') && progress.player.currentForm === 'greymon';
  }));
  await page.evaluate(() => {
    const battle = window.day15Battle;
    battle.applyEnemyDamage(65);
    battle.enemyAttack = 0;
    battle.player.x = battle.enemy.x - 110;
    battle.player.y = battle.enemy.y;
    battle.enemyTelegraph.cooldownMs = 0;
  });
  await page.getByText('보스 · 3페이즈').waitFor();
  await page.waitForFunction(() => window.day15Battle.enemyTelegraph.warningMs > 0);
  await page.screenshot({ path: resolve(evidence, 'day-15-phase3-warning.png') });
  await page.waitForFunction(() => window.day15Battle.enemyProjectiles.length >= 3,
    null, { timeout: 5000 });
  await page.evaluate(() => {
    const battle = window.day15Battle;
    battle.applyEnemyDamage(battle.enemyHealth.current * 3 + 100);
  });
  await page.getByRole('heading', { name: '승리' }).waitFor({ timeout: 5000 });
  assert(await page.evaluate(() => JSON.parse(localStorage.getItem('digimon-adventure-progress'))
    .flags.includes('boss-defeated')));
  await page.screenshot({ path: resolve(evidence, 'day-15-boss-victory.png') });
  await page.getByRole('button', { name: '필드 복귀' }).click();
  await page.waitForFunction(() => window.day15Field?.monsters?.find((monster) =>
    monster.id === 'boss-001')?.sprite.visible === false);
  await page.waitForFunction(async () => {
    const { openSaveDatabase, getSaveSlot } = await import('/src/storage/indexedDbSaveStorage.ts');
    const database = await openSaveDatabase();
    try { const save = await getSaveSlot(database, 1);
      return save?.progress.flags.includes('boss-defeated')
        && save.progress.player.currentForm === 'greymon'; }
    finally { database.close(); }
  }, null, { timeout: 15000 });
  await page.reload();
  await page.getByRole('button', { name: '이어하기' }).click();
  await page.getByRole('button', { name: '불러오기' }).first().click();
  await page.getByText('보스검수 · 숲').waitFor();
  assert(await page.evaluate(() => {
    const progress = JSON.parse(localStorage.getItem('digimon-adventure-progress'));
    return progress.player.currentForm === 'greymon'
      && progress.claimedBattleIds.includes('boss-001') && progress.flags.includes('boss-defeated');
  }));
  await page.screenshot({ path: resolve(evidence, 'day-15-boss-restored.png') });

  const hard = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  hard.on('pageerror', (error) => errors.push(error.message));
  await seedBossRoute(hard, origin, 'hard');
  await enterBoss(hard);
  assert.equal(await hard.evaluate(() => window.day15Battle.context.difficulty), 'hard');
  assert.equal(await hard.evaluate(() => window.day15Battle.enemyHealth.max), 168);
  await hard.evaluate(() => {
    window.day15Battle.playerHealth.current = 0;
    window.day15Battle.finishIfNeeded();
  });
  await hard.getByRole('heading', { name: '패배' }).waitFor();
  await hard.getByRole('button', { name: '필드 복귀' }).click();
  await hard.waitForFunction(() => window.day15Field?.monsters?.find((monster) =>
    monster.id === 'boss-001')?.sprite.visible === true);
  await hard.waitForTimeout(1100);
  await enterBoss(hard);
  assert.equal(await hard.evaluate(() => window.day15Battle.enemyHealth.current), 168);
  await hard.screenshot({ path: resolve(evidence, 'day-15-hard-retry.png') });

  const easy = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  easy.on('pageerror', (error) => errors.push(error.message));
  await seedBossRoute(easy, origin, 'easy');
  await enterBoss(easy);
  assert.equal(await easy.evaluate(() => window.day15Battle.context.difficulty), 'easy');
  assert.equal(await easy.evaluate(() => window.day15Battle.enemyHealth.max), 96);
  await easy.evaluate(() => window.day15Battle.applyEnemyDamage(35));
  await easy.getByRole('dialog', { name: '동료가 가위 팔 앞에 멈춰 섰다' }).waitFor();
  await easy.getByRole('button', { name: '계속 싸운다' }).click();
  assert(!(await easy.evaluate(() => JSON.parse(localStorage.getItem('digimon-adventure-progress'))
    .flags.includes('courage-crisis-resolved'))));
  await easy.evaluate(() => {
    const battle = window.day15Battle;
    battle.enemyAttack = 0;
    battle.player.x = battle.enemy.x - 100;
    battle.player.y = battle.enemy.y;
    battle.enemyTelegraph.cooldownMs = 0;
  });
  await easy.waitForFunction(() => window.day15Battle.enemyTelegraph.warningMs > 0);
  assert(await easy.evaluate(() => window.day15Battle.enemyTelegraph.warningMs <= 1035
    && window.day15Battle.enemyTelegraph.warningMs > 0));
  await easy.screenshot({ path: resolve(evidence, 'day-15-easy-warning.png') });
  assert.deepEqual(errors, []);
  console.log('Day 15 Chrome: gated boss → arena → crisis choice → Greymon → victory → restore; hard defeat/retry; easy warning/continue; no page errors');
} finally {
  await browser?.close();
  await server.close();
}
