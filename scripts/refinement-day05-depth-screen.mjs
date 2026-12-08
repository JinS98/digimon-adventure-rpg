import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { createServer } from 'vite';
import { enterFirstField, holdWorldKey } from './prologue-screen-route.mjs';

async function findEastPassRoute(page) {
  return page.evaluate(() => {
    const scene = window.day05DepthScene;
    const cell = 8;
    const columns = Math.floor(scene.worldSize.width / cell);
    const rows = Math.floor(scene.worldSize.height / cell);
    const start = {
      x: Math.max(0, Math.min(columns - 1, Math.round(scene.actor.x / cell))),
      y: Math.max(0, Math.min(rows - 1, Math.round(scene.actor.y / cell))),
    };
    let startIndex = -1;
    let startDistance = Number.POSITIVE_INFINITY;
    for (let y = Math.max(0, start.y - 4); y <= Math.min(rows - 1, start.y + 4); y += 1) {
      for (let x = Math.max(0, start.x - 4); x <= Math.min(columns - 1, start.x + 4); x += 1) {
        const worldX = x * cell + cell / 2;
        const worldY = y * cell + cell / 2;
        const distance = Math.hypot(worldX - scene.actor.x, worldY - scene.actor.y);
        if (distance < startDistance && scene.canOccupy(worldX, worldY)) {
          startDistance = distance;
          startIndex = y * columns + x;
        }
      }
    }
    if (startIndex === -1) return null;
    const parents = new Int32Array(columns * rows).fill(-2);
    const queue = [startIndex];
    parents[startIndex] = -1;
    let goal = -1;
    for (let cursor = 0; cursor < queue.length && goal === -1; cursor += 1) {
      const index = queue[cursor];
      const x = index % columns;
      const y = Math.floor(index / columns);
      const worldX = x * cell + cell / 2;
      const worldY = y * cell + cell / 2;
      if (Math.hypot(worldX - 1200, worldY - 624) <= 28 && scene.canOccupy(worldX, worldY)) {
        goal = index;
        break;
      }
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const nextX = x + dx;
        const nextY = y + dy;
        if (nextX < 0 || nextX >= columns || nextY < 0 || nextY >= rows) continue;
        const next = nextY * columns + nextX;
        if (parents[next] !== -2) continue;
        if (!scene.canOccupy(nextX * cell + cell / 2, nextY * cell + cell / 2)) continue;
        parents[next] = index;
        queue.push(next);
      }
    }
    if (goal === -1) return { start: { x: scene.actor.x, y: scene.actor.y }, visited: queue.length,
      world: scene.worldSize, targetCandidates: [[1200, 624], [1184, 624], [1216, 624],
        [1200, 608], [1200, 640]].map(([x, y]) => ({ x, y, walkable: scene.canOccupy(x, y) })) };
    const path = [];
    for (let index = goal; index !== -1; index = parents[index])
      path.push({ x: index % columns, y: Math.floor(index / columns) });
    path.reverse();
    const runs = [];
    for (let index = 1; index < path.length; index += 1) {
      const previous = path[index - 1];
      const current = path[index];
      const dx = current.x - previous.x;
      const dy = current.y - previous.y;
      const direction = dx === 1 ? 'ArrowRight' : dx === -1 ? 'ArrowLeft'
        : dy === 1 ? 'ArrowDown' : 'ArrowUp';
      const last = runs.at(-1);
      if (last?.direction === direction) last.steps += 1;
      else runs.push({ direction, steps: 1 });
    }
    return { start: { x: scene.actor.x, y: scene.actor.y }, goal: path.at(-1), runs };
  });
}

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
    const { PrototypeScene } = await import('/src/game/scenes/PrototypeScene.ts');
    const create = PrototypeScene.prototype.create;
    PrototypeScene.prototype.create = function (...args) {
      window.day05DepthScene = this;
      return create.apply(this, args);
    };
  });
  await page.getByRole('button', { name: '새 게임' }).click();
  await page.getByRole('button', { name: '선택' }).first().click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '플레이어 이름' }).fill('숲전경검수');
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('radio', { name: /아구몬/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('button', { name: '확정하고 시작' }).click();
  await page.getByRole('region', { name: '대화' }).waitFor();
  await enterFirstField(page);
  await page.getByText('숲전경검수 · 디지털 월드').waitFor();
  await holdWorldKey(page, 'ArrowRight', 550);
  await page.getByText('숲전경검수 · 숲').waitFor();
  await page.waitForFunction(() => window.day05DepthScene?.mapId === 'sample-grove'
    && window.day05DepthScene.forestForeground.length === 3);
  await page.screenshot({ path: resolve(evidence, 'day-05-depth-forest-entry.png') });
  const patrolStart = await page.evaluate(() => window.day05DepthScene.monsters
    .find((monster) => monster.id === 'roamer-001').patrol.x);
  await page.waitForTimeout(650);
  const patrolEnd = await page.evaluate(() => window.day05DepthScene.monsters
    .find((monster) => monster.id === 'roamer-001').patrol.x);
  assert.notEqual(patrolEnd, patrolStart, 'forest roamer patrol did not move');
  const softenedEdge = await page.evaluate(() => {
    const scene = window.day05DepthScene;
    const legacyCanOccupy = (x, y) => {
      for (const offsetX of [-9, 9]) for (const offsetY of [5, 12])
        if (scene.collisionLayer.getTileAtWorldXY(x + offsetX, y + offsetY)?.index === 2) return false;
      return true;
    };
    for (let y = 96; y < 736; y += 2) for (let x = 64; x < 1216; x += 2)
      if (scene.canOccupy(x, y) && !legacyCanOccupy(x, y)) return { x, y };
    return null;
  });
  assert(softenedEdge, 'the forest should expose a narrow walkable margin at painted foliage edges');
  const start = await page.evaluate(() => ({
    waterFrame: window.day05DepthScene.forestWaterFrame,
    player: { x: window.day05DepthScene.actor.x, y: window.day05DepthScene.actor.y },
  }));
  await holdWorldKey(page, 'ArrowRight', 2000);
  await holdWorldKey(page, 'ArrowDown', 2200);
  await page.screenshot({ path: resolve(evidence, 'day-05-depth-pond-before.png') });
  await page.waitForTimeout(720);
  const later = await page.evaluate(() => ({
    waterFrame: window.day05DepthScene.forestWaterFrame,
    player: { x: window.day05DepthScene.actor.x, y: window.day05DepthScene.actor.y },
  }));
  assert(later.waterFrame > start.waterFrame, 'forest water overlay did not advance');
  await page.screenshot({ path: resolve(evidence, 'day-05-depth-pond-after.png') });
  const before = PNG.sync.read(await readFile(resolve(evidence, 'day-05-depth-pond-before.png')));
  const after = PNG.sync.read(await readFile(resolve(evidence, 'day-05-depth-pond-after.png')));
  let changedWaterPixels = 0;
  for (let y = 550; y < before.height; y += 1) for (let x = 0; x < before.width; x += 1) {
    const offset = (y * before.width + x) * 4;
    if (before.data[offset] !== after.data[offset]
      || before.data[offset + 1] !== after.data[offset + 1]
      || before.data[offset + 2] !== after.data[offset + 2]) changedWaterPixels += 1;
  }
  assert(changedWaterPixels > 100, `pond pixels did not animate: ${changedWaterPixels}`);
  await holdWorldKey(page, 'ArrowRight', 1300);
  if (await page.getByRole('button', { name: '도주' }).isVisible())
    await page.getByRole('button', { name: '도주' }).click();
  await page.screenshot({ path: resolve(evidence, 'day-05-depth-canopy.png') });
  let eastPass;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const route = await findEastPassRoute(page);
    assert(route?.runs, `no walkable keyboard route to the east sealed passage: ${JSON.stringify(route)}`);
    for (const run of route.runs) {
      await holdWorldKey(page, run.direction, Math.max(40, Math.round(run.steps * 8 / 130 * 1000) - 25));
      const battle = page.getByRole('button', { name: '도주' });
      if (await battle.isVisible()) {
        await battle.click();
        await page.getByText('캠프전경 숲').waitFor({ timeout: 5000 });
        break;
      }
    }
    eastPass = await page.evaluate(() => {
      const scene = window.day05DepthScene;
      return { x: scene.actor.x, y: scene.actor.y,
        walkable: scene.canOccupy(scene.actor.x, scene.actor.y),
        distance: Math.hypot(scene.actor.x - 1200, scene.actor.y - 624) };
    });
    console.log(`East pass keyboard attempt ${attempt + 1}: ${eastPass.distance.toFixed(1)}px, ${route.runs.length} segments`);
    if (eastPass.walkable && eastPass.distance <= 32) break;
  }
  assert(eastPass?.walkable && eastPass.distance <= 32,
    `keyboard route did not reach the east sealed passage: ${JSON.stringify(eastPass)}`);
  await holdWorldKey(page, 't', 120);
  await page.getByText('울창한 덩굴이 안쪽 숲길을 막고 있습니다.').waitFor({ timeout: 3000 });
  await page.screenshot({ path: resolve(evidence, 'day-05-east-pass-inspected.png') });

  const cameraCorners = [
    ['north-west', 12, 14], ['north-east', 1268, 14],
    ['south-west', 12, 818], ['south-east', 1268, 818],
  ];
  const cameraRanges = [];
  for (const [name, x, y] of cameraCorners) {
    await page.evaluate(([targetX, targetY]) => window.day05DepthScene.actor.setPosition(targetX, targetY), [x, y]);
    await page.waitForTimeout(180);
    const range = await page.evaluate(() => {
      const scene = window.day05DepthScene;
      const camera = scene.cameras.main;
      return { scrollX: camera.scrollX, scrollY: camera.scrollY,
        maxX: scene.worldSize.width - camera.width, maxY: scene.worldSize.height - camera.height };
    });
    assert(range.scrollX >= -1 && range.scrollY >= -1
      && range.scrollX <= range.maxX + 1 && range.scrollY <= range.maxY + 1,
    `camera escaped forest bounds at ${name}: ${JSON.stringify(range)}`);
    cameraRanges.push({ name, ...range });
  }
  assert.deepEqual(errors, []);
  console.log('Day 05 forest Chrome: camp→field→forest; three foreground masks; softened edge',
    softenedEdge, '; pond frame', start, later, { changedWaterPixels },
    '; patrol', patrolStart, patrolEnd, '; east pass via arrow keys', eastPass, '; camera', cameraRanges,
    '; no page errors');
} finally {
  await browser?.close();
  await server.close();
}
