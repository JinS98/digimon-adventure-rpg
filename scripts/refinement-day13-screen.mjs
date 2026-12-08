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
async function startNewGame(page, partner) {
  await page.getByRole('button', { name: '새 게임' }).click();
  await page.getByRole('button', { name: '선택' }).first().click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('열셋검수');
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('radio', { name: partner }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
}
try {
  await server.listen();
  const address = server.httpServer.address();
  assert(address && typeof address !== 'string');
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-gpu'] });
  const url = `http://127.0.0.1:${address.port}/`;
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url);
  await startNewGame(page, /아구몬/);
  const dialogue = page.getByRole('region', { name: '대화' });
  await dialogue.waitFor();
  let curiousPath;
  for (let step = 0; step < 20 && await dialogue.isVisible(); step++) {
    curiousPath = await dialogue.locator('[data-expression="curious"] img').getAttribute('src').catch(() => null);
    if (curiousPath) break;
    await dialogue.getByRole('button').first().click();
  }
  assert(curiousPath?.includes('-curious-v1.png'), 'camp dialogue must show curious art');
  await page.screenshot({ path: resolve(evidence, 'day-13-camp-curious.png') });
  for (let step = 0; step < 100 && await dialogue.isVisible(); step++)
    await dialogue.getByRole('button').first().click();
  await page.screenshot({ path: resolve(evidence, 'day-13-camp-agumon.png') });

  const sandbox = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  sandbox.on('pageerror', (error) => errors.push(error.message));
  await sandbox.goto(url);
  await sandbox.evaluate(async () => {
    const [{ createGame }, { GameBridge }, { createDefaultBindings }] = await Promise.all([
      import('/src/game/createGame.ts'), import('/src/game/gameBridge.ts'),
      import('/src/domain/keyBindings.ts'),
    ]);
    document.getElementById('root').style.display = 'none';
    const parent = document.createElement('div');
    parent.style.cssText = 'position:absolute;inset:0;background:#172b29';
    document.body.append(parent);
    const bridge = new GameBridge();
    const game = createGame(parent, bridge, createDefaultBindings(), () => 'normal',
      () => 'agumon', () => false, () => null, () => 'summer-camp', () => true);
    window.day13Review = { game, bridge };
  });
  await sandbox.waitForFunction(() => window.day13Review?.game.scene.getScene('Prototype').npcs?.length > 0);
  const initial = await sandbox.evaluate(() => {
    const scene = window.day13Review.game.scene.getScene('Prototype');
    return scene.npcs.map((npc) => ({ role: npc.roleId, key: npc.sprite.texture.key, scale: npc.sprite.scaleX }));
  });
  assert.equal(initial.length, 6);
  assert(!initial.some((npc) => npc.role === 'courage'));
  assert(initial.every((npc) => npc.key === `adventure-npc-${npc.role}`));
  assert(initial.every((npc) => npc.scale === 0.94));
  const move = await sandbox.evaluate(() => {
    const { game, bridge } = window.day13Review;
    const scene = game.scene.getScene('Prototype');
    const npc = scene.npcs.find((candidate) => candidate.roleId === 'friendship');
    const target = [40, -40, 24, -24].map((dx) => ({ x: npc.x + dx, y: npc.y }))
      .find((point) => scene.canOccupy(point.x, point.y));
    if (!target) throw new Error('No walkable nearby NPC target');
    bridge.sendCommand({ type: 'move-story-actor', sceneId: 'Prototype',
      actorRoleId: 'friendship', actor: 'npc', ...target });
    return { x: npc.x, y: npc.y, target };
  });
  await sandbox.waitForFunction(() => {
    const npc = window.day13Review.game.scene.getScene('Prototype').npcs
      .find((candidate) => candidate.roleId === 'friendship');
    return npc?.target && Number(npc.sprite.frame.name) % 4 !== 0;
  });
  const moving = await sandbox.evaluate(() => {
    const npc = window.day13Review.game.scene.getScene('Prototype').npcs
      .find((candidate) => candidate.roleId === 'friendship');
    return { x: npc.x, frame: Number(npc.sprite.frame.name) };
  });
  assert.notEqual(moving.x, move.x);
  await sandbox.screenshot({ path: resolve(evidence, 'day-13-npc-moving.png') });
  await sandbox.waitForFunction(() => {
    const npc = window.day13Review.game.scene.getScene('Prototype').npcs
      .find((candidate) => candidate.roleId === 'friendship');
    return npc && !npc.target && Number(npc.sprite.frame.name) % 4 === 0;
  });
  for (const [direction, dx, dy, row] of [
    ['down', 0, 28, 0], ['up', 0, -28, 1],
    ['left', -28, 0, 2], ['right', 28, 0, 3],
  ]) {
    await sandbox.evaluate(({ dx, dy }) => {
      const { game, bridge } = window.day13Review;
      const scene = game.scene.getScene('Prototype');
      const npc = scene.npcs.find((candidate) => candidate.roleId === 'friendship');
      npc.x = 400;
      npc.y = 300;
      npc.sprite.setPosition(400, 300);
      if (!scene.canOccupy(400 + dx, 300 + dy)) throw new Error('Four-way test lane blocked');
      bridge.sendCommand({ type: 'move-story-actor', sceneId: 'Prototype',
        actorRoleId: 'friendship', actor: 'npc', x: 400 + dx, y: 300 + dy });
    }, { dx, dy });
    await sandbox.waitForFunction(({ row }) => {
      const npc = window.day13Review.game.scene.getScene('Prototype').npcs
        .find((candidate) => candidate.roleId === 'friendship');
      const frame = Number(npc.sprite.frame.name);
      return frame >= row * 4 + 1 && frame <= row * 4 + 3;
    }, { row });
  }
  await sandbox.evaluate(() => window.day13Review.game.scene.start('Prototype',
    { mapId: 'summer-camp', spawnX: 400, spawnY: 368 }));
  await sandbox.waitForFunction(() => window.day13Review.game.scene.getScene('Prototype').npcs?.length === 6);
  const reentry = await sandbox.evaluate(() => window.day13Review.game.scene.getScene('Prototype').npcs.length);
  assert.equal(reentry, initial.length);

  const alternative = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  alternative.on('pageerror', (error) => errors.push(error.message));
  await alternative.goto(url);
  await startNewGame(alternative, /파피몬/);
  const otherDialogue = alternative.getByRole('region', { name: '대화' });
  await otherDialogue.waitFor();
  for (let step = 0; step < 100 && await otherDialogue.isVisible(); step++)
    await otherDialogue.getByRole('button').first().click();
  await alternative.screenshot({ path: resolve(evidence, 'day-13-camp-gabumon.png') });
  const alternativeRoles = await sandbox.evaluate(async () => {
    const { game, bridge } = window.day13Review;
    const parent = game.canvas.parentElement;
    game.destroy(true);
    const [{ createGame }, { createDefaultBindings }] = await Promise.all([
      import('/src/game/createGame.ts'), import('/src/domain/keyBindings.ts'),
    ]);
    const next = createGame(parent, bridge, createDefaultBindings(), () => 'normal',
      () => 'gabumon', () => false, () => null, () => 'summer-camp', () => true);
    window.day13Review.game = next;
    return true;
  });
  assert(alternativeRoles);
  await sandbox.waitForFunction(() => window.day13Review.game.scene.getScene('Prototype').npcs?.length > 0);
  const gabumonRoles = await sandbox.evaluate(() => window.day13Review.game.scene.getScene('Prototype').npcs
    .map((npc) => npc.roleId));
  assert(gabumonRoles.includes('courage'));
  assert(!gabumonRoles.includes('friendship'));
  const loaded = await sandbox.evaluate(async () => {
    const roles = ['courage', 'friendship', 'love', 'knowledge',
      'purity', 'sincerity', 'hope', 'light'];
    const paths = roles.flatMap((role) => ['neutral', 'curious', 'cheerful'].map((expression) =>
      `/assets/portraits/adventure-${role}${expression === 'neutral' ? '' : `-${expression}`}-v1.png`));
    return Promise.all(paths.map(async (path) => {
      const img = new Image();
      img.src = path;
      await img.decode();
      return [img.naturalWidth, img.naturalHeight];
    }));
  });
  assert(loaded.every(([width, height]) => width === 48 && height === 48));

  const battlePreview = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  battlePreview.on('pageerror', (error) => errors.push(error.message));
  await battlePreview.goto(url);
  await battlePreview.evaluate(async () => {
    const [{ createGame }, { GameBridge }, { createDefaultBindings },
      { createBattleContext }, { createFieldSnapshot }] = await Promise.all([
      import('/src/game/createGame.ts'), import('/src/game/gameBridge.ts'),
      import('/src/domain/keyBindings.ts'), import('/src/domain/battleContext.ts'),
      import('/src/domain/fieldSnapshot.ts'),
    ]);
    document.getElementById('root').style.display = 'none';
    const parent = document.createElement('div');
    parent.style.cssText = 'position:absolute;inset:0;background:#172b29';
    document.body.append(parent);
    const game = createGame(parent, new GameBridge(), createDefaultBindings(), () => 'normal');
    const field = createFieldSnapshot('sample-grove', { x: 700, y: 430 }, 'right', new Map(), new Map());
    const context = createBattleContext('roamer-001', 'normal', field);
    window.day13BattleGame = game;
    game.events.once('ready', () => game.scene.start('Battle', context));
  });
  await battlePreview.waitForFunction(() => window.day13BattleGame?.scene.getScene('Battle')?.enemyVisual
    ?.texture?.key === 'digimon-gazimon-project');
  const scale = await battlePreview.evaluate(() => {
    const scene = window.day13BattleGame.scene.getScene('Battle');
    return { player: scene.playerVisual.scaleX, enemy: scene.enemyVisual.scaleX,
      companions: scene.companions.map((companion) => companion.visual.scaleX) };
  });
  assert.equal(scale.player, 0.82);
  assert.equal(scale.enemy, 0.82);
  assert(scale.companions.every((value) => value < 0.82));
  await battlePreview.screenshot({ path: resolve(evidence, 'day-13-battle-scale.png') });
  const initialBattlePosition = await battlePreview.evaluate(() => {
    const player = window.day13BattleGame.scene.getScene('Battle').player;
    return { x: player.x, y: player.y };
  });
  await battlePreview.keyboard.down('ArrowUp');
  await battlePreview.waitForTimeout(1000);
  await battlePreview.keyboard.up('ArrowUp');
  const edgePosition = await battlePreview.evaluate(async () => {
    const scene = window.day13BattleGame.scene.getScene('Battle');
    const { isArenaPositionWalkable } = await import('/src/domain/arena.ts');
    return { x: scene.player.x, y: scene.player.y,
      walkable: isArenaPositionWalkable(scene.player.x, scene.player.y) };
  });
  assert(edgePosition.y < initialBattlePosition.y - 80, 'keyboard movement reaches the upper clearing edge');
  assert(edgePosition.y >= 90 && edgePosition.walkable, 'scaled player can approach the arena edge safely');
  await battlePreview.screenshot({ path: resolve(evidence, 'day-13-battle-upper-edge.png') });
  assert.deepEqual(errors, []);
  console.log('Day 13 Chrome: role NPCs, camp dialogue, four-way NPC walking, scene reentry, partner replacement, 24 portraits, smaller battle Digimon; no page errors');
} finally {
  await browser?.close();
  await server.close();
}
