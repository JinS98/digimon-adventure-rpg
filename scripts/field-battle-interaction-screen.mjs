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
  await page.evaluate(async () => {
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
      () => 'agumon', () => false, () => null, () => 'sample-field', () => true);
    window.interactionReview = { game, bridge };
  });
  await page.waitForFunction(() => window.interactionReview?.game.scene.getScene('Prototype').actor);
  const field = await page.evaluate(() => {
    const scene = window.interactionReview.game.scene.getScene('Prototype');
    return { spawnX: scene.actor.x,
      pondGid: scene.collisionLayer.getTileAtWorldXY(100, 180)?.index,
      treeGid: scene.collisionLayer.getTileAtWorldXY(290, 200)?.index,
      pondBlocked: !scene.canOccupy(100, 180),
      treeBlocked: !scene.canOccupy(300, 200),
      pathOpen: scene.canOccupy(400, 300) };
  });
  assert.deepEqual(field, { spawnX: 336, pondGid: 2, treeGid: 2,
    pondBlocked: true, treeBlocked: true, pathOpen: true });
  await page.screenshot({ path: resolve(evidence, 'interaction-field-collision.png') });
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(550);
  await page.keyboard.up('ArrowLeft');
  const stoppedX = await page.evaluate(() => window.interactionReview.game.scene.getScene('Prototype').actor.x);
  assert(stoppedX >= 329 && stoppedX < 336, `first-field tree collision should stop at the painted edge: ${stoppedX}`);
  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(180);
  const firstWalkFrame = await page.evaluate(() => {
    const scene = window.interactionReview.game.scene.getScene('Prototype');
    return { human: scene.actor.anims.isPlaying,
      partner: Number(scene.partnerFollower.sprite.frame.name) };
  });
  await page.waitForTimeout(120);
  const secondWalkFrame = await page.evaluate(() => Number(
    window.interactionReview.game.scene.getScene('Prototype').partnerFollower.sprite.frame.name));
  assert(firstWalkFrame.human, 'human walk animation should play while moving');
  assert.notEqual(firstWalkFrame.partner, secondWalkFrame, 'partner must alternate walk frames');
  await page.screenshot({ path: resolve(evidence, 'interaction-field-walk.png') });
  await page.waitForTimeout(1900);
  await page.keyboard.up('ArrowDown');
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(460);
  await page.keyboard.up('ArrowLeft');
  const aroundTree = await page.evaluate(() => {
    const actor = window.interactionReview.game.scene.getScene('Prototype').actor;
    return { x: actor.x, y: actor.y };
  });
  assert(aroundTree.x < 300 && aroundTree.y > 420, `lower path should lead around tree: ${JSON.stringify(aroundTree)}`);
  await page.screenshot({ path: resolve(evidence, 'interaction-field-tree-detour.png') });

  await page.evaluate(() => window.interactionReview.game.scene.start('Prototype',
    { mapId: 'sample-grove', spawnX: 160, spawnY: 180 }));
  await page.waitForFunction(() => window.interactionReview.game.scene.getScene('Prototype').mapId === 'sample-grove'
    && window.interactionReview.game.scene.getScene('Prototype').actor);
  const grove = await page.evaluate(() => {
    const scene = window.interactionReview.game.scene.getScene('Prototype');
    return { pond: !scene.canOccupy(240, 576), trunk: !scene.canOccupy(600, 420),
      lane: scene.canOccupy(160, 180) };
  });
  assert.deepEqual(grove, { pond: true, trunk: true, lane: true });
  await page.screenshot({ path: resolve(evidence, 'interaction-grove-collision.png') });

  await page.evaluate(() => window.interactionReview.game.scene.start('Prototype',
    { mapId: 'summer-camp', spawnX: 400, spawnY: 368 }));
  await page.waitForFunction(() => window.interactionReview.game.scene.getScene('Prototype').mapId === 'summer-camp'
    && window.interactionReview.game.scene.getScene('Prototype').actor);
  const camp = await page.evaluate(() => {
    const scene = window.interactionReview.game.scene.getScene('Prototype');
    return { leftTent: !scene.canOccupy(130, 160), rightTent: !scene.canOccupy(600, 160),
      middlePath: scene.canOccupy(400, 240) };
  });
  assert.deepEqual(camp, { leftTent: true, rightTent: true, middlePath: true });
  await page.screenshot({ path: resolve(evidence, 'interaction-camp-collision.png') });

  await page.evaluate(async () => {
    const [{ createBattleContext }, { createFieldSnapshot }] = await Promise.all([
      import('/src/domain/battleContext.ts'), import('/src/domain/fieldSnapshot.ts'),
    ]);
    const { game } = window.interactionReview;
    game.scene.stop('Prototype');
    const field = createFieldSnapshot('sample-grove', { x: 700, y: 430 }, 'right', new Map(), new Map());
    game.scene.start('Battle', createBattleContext('roamer-001', 'normal', field, 'agumon', new Set()));
  });
  await page.waitForFunction(() => window.interactionReview.game.scene.getScene('Battle').playerVisual);
  await page.evaluate(() => {
    const scene = window.interactionReview.game.scene.getScene('Battle');
    scene.enemySpeed = 0;
    scene.enemyAttack = 0;
  });
  for (const [key, direction] of [['ArrowLeft', 2], ['ArrowRight', 3],
    ['ArrowUp', 1], ['ArrowDown', 0]]) {
    await page.keyboard.down(key);
    await page.waitForTimeout(100);
    const movingFrame = await page.evaluate(() => window.interactionReview.game.scene.getScene('Battle').playerVisual.frame.name);
    assert.equal(Math.floor(movingFrame / 4), direction, `keyboard ${key} should set the facing direction`);
    assert.notEqual(movingFrame % 4, 0, `keyboard ${key} should play a walk pose`);
    await page.keyboard.up(key);
    await page.waitForTimeout(50);
    assert.equal(await page.evaluate(() => window.interactionReview.game.scene.getScene('Battle').playerVisual.frame.name),
      direction * 4, `keyboard ${key} should return to a matching idle pose`);
    const file = `interaction-battle-facing-${key.replace('Arrow', '').toLowerCase()}.png`;
    await page.screenshot({ path: resolve(evidence, file) });
  }
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(100);
  await page.screenshot({ path: resolve(evidence, 'interaction-battle-facing-left.png') });
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(100);
  await page.screenshot({ path: resolve(evidence, 'interaction-battle-facing-right.png') });
  await page.keyboard.up('ArrowRight');
  await page.evaluate(() => { window.interactionReview.game.scene.getScene('Battle').player.x = 520; });
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => window.interactionReview.game.scene.getScene('Battle').enemyVisual.frame.name), 3);
  await page.screenshot({ path: resolve(evidence, 'interaction-battle-enemy-facing-right.png') });
  await page.evaluate(() => { window.interactionReview.game.scene.getScene('Battle').player.x = 180; });
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => window.interactionReview.game.scene.getScene('Battle').enemyVisual.frame.name), 2);

  for (const [key, id, duration] of [['q', 'ember-burst', 70], ['e', 'guard-break', 90],
    ['r', 'rapid-shot', 45]]) {
    await page.keyboard.down(key);
    await page.waitForTimeout(duration);
    const casting = await page.evaluate(() => {
      const scene = window.interactionReview.game.scene.getScene('Battle');
      return { skill: scene.rangeIndicator.skill?.id,
        poseX: scene.playerVisual.x - scene.player.x,
        scaleY: scene.playerVisual.scaleY,
        geometry: scene.rangeIndicator.graphics.commandBuffer.length };
    });
    assert.equal(casting.skill, id);
    assert(casting.poseX < 0, `${id} should draw back before release`);
    assert(casting.scaleY > 1, `${id} should stretch before release`);
    assert(casting.geometry > 0, `${id} should draw a translucent range`);
    await page.screenshot({ path: resolve(evidence, `interaction-battle-${id}-range.png`) });
    await page.keyboard.up(key);
    await page.waitForTimeout(750);
  }
  await page.evaluate(() => window.interactionReview.bridge.sendCommand({
    type: 'set-battle-form', sceneId: 'Battle', formId: 'greymon', mode: 'sync',
  }));
  await page.evaluate(() => {
    const scene = window.interactionReview.game.scene.getScene('Battle');
    scene.enemySpeed = 0;
    scene.player.setPosition(320, 180);
  });
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(140);
  const greymonWalkFrame = await page.evaluate(() => {
    const scene = window.interactionReview.game.scene.getScene('Battle');
    return { texture: scene.playerVisual.texture.key, frame: Number(scene.playerVisual.frame.name) };
  });
  assert.equal(greymonWalkFrame.texture, 'field-walk-greymon');
  assert.equal(Math.floor(greymonWalkFrame.frame / 4), 1, 'Greymon should face up while walking');
  assert.notEqual(greymonWalkFrame.frame % 4, 0, 'Greymon should use a stride pose while moving');
  await page.screenshot({ path: resolve(evidence, 'day-07-greymon-walk-up.png') });
  await page.keyboard.up('ArrowUp');
  await page.waitForTimeout(80);
  assert.equal(await page.evaluate(() => Number(
    window.interactionReview.game.scene.getScene('Battle').playerVisual.frame.name)), 4,
  'Greymon should settle into its up-facing idle pose');
  await page.screenshot({ path: resolve(evidence, 'day-07-greymon-idle-up.png') });
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(100);
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(60);
  await page.keyboard.down('q');
  await page.waitForTimeout(100);
  const mega = await page.evaluate(() => {
    const scene = window.interactionReview.game.scene.getScene('Battle');
    return { form: scene.visibleForm, skill: scene.rangeIndicator.skill?.id,
      poseX: scene.playerVisual.x - scene.player.x, scaleY: scene.playerVisual.scaleY };
  });
  assert.equal(mega.form, 'greymon');
  assert.equal(mega.skill, 'mega-flame');
  assert(mega.poseX < 0 && mega.scaleY > 1);
  await page.screenshot({ path: resolve(evidence, 'interaction-battle-mega-flame-range.png') });
  await page.keyboard.up('q');
  await page.evaluate(() => window.interactionReview.bridge.sendCommand({
    type: 'leave-battle', sceneId: 'Battle', mode: 'flee',
  }));
  await page.waitForFunction(() => window.interactionReview.game.scene.getScene('Battle').rangeIndicator === null);
  assert.deepEqual(errors, []);
  console.log('Interaction Chrome: field/forest collision and walk, four keyboard facing directions, battle skills; 0 page errors');
} finally {
  await browser?.close();
  await server.close();
}
