import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => {
  type Listener = { callback: () => void; context: unknown; once: boolean };

  class SceneEvents {
    private listeners = new Map<string, Listener[]>();

    once(event: string, callback: () => void, context: unknown) {
      this.listeners.set(event, [...(this.listeners.get(event) ?? []), { callback, context, once: true }]);
    }

    on(event: string, callback: () => void, context: unknown) {
      this.listeners.set(event, [...(this.listeners.get(event) ?? []), { callback, context, once: false }]);
    }

    off(event: string, callback: () => void, context: unknown) {
      this.listeners.set(event, (this.listeners.get(event) ?? []).filter(
        (listener) => listener.callback !== callback || listener.context !== context,
      ));
    }

    emit(event: string) {
      const listeners = this.listeners.get(event) ?? [];
      this.listeners.set(event, listeners.filter((listener) => !listener.once));
      for (const listener of listeners) listener.callback.call(listener.context);
    }

    listenerCount(event: string) {
      return this.listeners.get(event)?.length ?? 0;
    }
  }

  class Scene {
    events = new SceneEvents();
    actors: Array<{ x: number; y: number; depth: number; frame: number; played: string[]; stopped: number; anims: { play: (key: string) => void; stop: () => void }; setFrame: (frame: number) => void; setDepth: (depth: number) => void }> = [];
    rectangles: Array<{ x: number; y: number; setFillStyle: ReturnType<typeof vi.fn>; destroy: ReturnType<typeof vi.fn> }> = [];
    images: Array<{ x: number; y: number; key: string; frame: number; originY: number;
      depth: number; alpha: number; tint: number; destroy: ReturnType<typeof vi.fn>;
      setPosition: (x: number, y: number) => object }> = [];
    texts: Array<{ x: number; y: number; label: string; visible: boolean;
      setText: ReturnType<typeof vi.fn>; setPosition: (x: number, y: number) => object;
      setVisible: (visible: boolean) => object }> = [];
    ellipses: Array<{ x: number; y: number; depth: number; setDepth: (depth: number) => void }> = [];
    graphicsObjects: Array<{ points: Array<{ x: number; y: number }>; destroyed: boolean }> = [];
    tweenConfigs: Array<{ onComplete?: () => void }> = [];
    tweenStops: Array<ReturnType<typeof vi.fn>> = [];
    tweens = { add: (config: { onComplete?: () => void }) => {
      this.tweenConfigs.push(config);
      const stop = vi.fn();
      this.tweenStops.push(stop);
      return { stop };
    } };
    addedKeys: Array<{ code: number; isDown: boolean }> = [];
    removedCodes: number[] = [];
    restartCount = 0;
    restartData: unknown = null;
    scene = { restart: (data?: unknown) => { this.restartCount += 1; this.restartData = data; },
      pause: vi.fn(), launch: vi.fn(), stop: vi.fn(), resume: vi.fn() };
    load = { tilemapTiledJSON: vi.fn(), image: vi.fn(), svg: vi.fn(), spritesheet: vi.fn(), audio: vi.fn() };
    sound = { add: vi.fn(() => ({ play: vi.fn(), pause: vi.fn(), resume: vi.fn(), stop: vi.fn(), destroy: vi.fn() })) };
    anims = { exists: () => false, create: vi.fn(), generateFrameNumbers: () => [] };
    cameras = { main: { setBounds: vi.fn(), startFollow: vi.fn(), stopFollow: vi.fn(), pan: vi.fn(),
      resetFX: vi.fn(), fadeOut: vi.fn(), fadeIn: vi.fn(), shake: vi.fn() } };
    delayedCalls: Array<{ callback: () => void; remove: ReturnType<typeof vi.fn> }> = [];
    time = { delayedCall: (_delay: number, callback: () => void) => {
      const timer = { callback, remove: vi.fn() };
      this.delayedCalls.push(timer);
      return timer;
    } };
    make = { graphics: () => this.add.graphics(), tilemap: () => ({
      widthInPixels: 960,
      heightInPixels: 640,
      getObjectLayer: () => ({ objects: [{ x: 425, y: 210, width: 24, height: 40 }] }),
      addTilesetImage: () => ({}),
      createLayer: () => ({ getTileAtWorldXY: () => null, replaceByIndex: vi.fn() }),
    }) };
    input: { activePointer: { worldX: number; worldY: number; pressed: boolean; rightPressed: boolean;
      leftButtonDown: () => boolean; rightButtonDown: () => boolean }; keyboard: {
      addKey: (code: number) => { isDown: boolean };
      removeKey: (key: { code: number; isDown: boolean }) => void;
    } | null } = {
      activePointer: { worldX: 460, worldY: 180, pressed: false, rightPressed: false,
        leftButtonDown() { return this.pressed; }, rightButtonDown() { return this.rightPressed; } },
      keyboard: {
        addKey: (code: number) => {
          const key = { code, isDown: false };
          this.addedKeys.push(key);
          return key;
        },
        removeKey: (key) => {
          key.isDown = false;
          this.removedCodes.push(key.code);
        },
      },
    };
    add = {
      graphics: () => {
        const graphic = { points: [] as Array<{ x: number; y: number }>, destroyed: false,
          setDepth: () => graphic,
          clear: () => { graphic.points = []; return graphic; },
          fillStyle: () => graphic,
          fillEllipse: () => graphic,
          fillRect: () => graphic,
          fillPoints: (points: Array<{ x: number; y: number }>) => { graphic.points = points; return graphic; },
          createGeometryMask: () => ({ destroy: vi.fn() }),
          lineStyle: () => graphic,
          lineBetween: () => graphic,
          strokePoints: () => graphic,
          destroy: () => { graphic.destroyed = true; } };
        this.graphicsObjects.push(graphic);
        return graphic;
      },
      rectangle: (x: number, y: number) => {
        const rectangle = { x, y, visible: true, setDepth: () => rectangle, setFillStyle: vi.fn(),
          setVisible: (visible: boolean) => { rectangle.visible = visible; return rectangle; }, destroy: vi.fn() };
        this.rectangles.push(rectangle);
        return rectangle;
      },
      image: (x: number, y: number, key: string, frame = 0) => {
        const image = { x, y, key, frame, originY: 0.5, depth: 0, alpha: 1, tint: 0xffffff, scale: 1,
          visible: true,
          destroy: vi.fn(),
          setDepth: (depth: number) => { image.depth = depth; return image; },
          setOrigin: (_originX: number, originY: number) => { image.originY = originY; return image; },
          setPosition: (nextX: number, nextY: number) => { image.x = nextX; image.y = nextY; return image; },
          setFrame: (nextFrame: number) => { image.frame = nextFrame; return image; },
          setTexture: (nextKey: string, nextFrame: number) => { image.key = nextKey; image.frame = nextFrame; return image; },
          setMask: () => image,
          setAlpha: (alpha: number) => { image.alpha = alpha; return image; },
          setVisible: (visible: boolean) => { image.visible = visible; return image; },
          setScale: (scale: number) => { image.scale = scale; return image; },
          setTint: (tint: number) => { image.tint = tint; return image; } };
        this.images.push(image);
        return image;
      },
      ellipse: (x: number, y: number) => {
        const ellipse = { x, y, depth: 0, visible: true, scale: 1,
          destroy: vi.fn(),
          setDepth: (depth: number) => { ellipse.depth = depth; return ellipse; },
          setScale: (scale: number) => { ellipse.scale = scale; return ellipse; },
          setVisible: (visible: boolean) => { ellipse.visible = visible; return ellipse; },
          setPosition: (nextX: number, nextY: number) => { ellipse.x = nextX; ellipse.y = nextY; return ellipse; },
        };
        this.ellipses.push(ellipse);
        return ellipse;
      },
      sprite: (x: number, y: number, key: string, frame = 0) => {
        const actor = { x, y, key, depth: 0, frame, originX: 0.5, originY: 0.5,
          played: [] as string[], stopped: 0,
          alpha: 1, tint: 0xffffff, scale: 1, scaleX: 1, scaleY: 1,
          rotation: 0, flipX: false, destroy: vi.fn(),
          anims: { play: (key: string) => { actor.played.push(key); }, stop: () => { actor.stopped += 1; } },
          setFrame: (nextFrame: number) => { actor.frame = nextFrame; return actor; },
          setDepth: (depth: number) => { actor.depth = depth; return actor; },
          setScale: (scaleX: number, scaleY = scaleX) => {
            actor.scale = scaleX; actor.scaleX = scaleX; actor.scaleY = scaleY; return actor;
          },
          setRotation: (rotation: number) => { actor.rotation = rotation; return actor; },
          setFlipX: (flipX: boolean) => { actor.flipX = flipX; return actor; },
          setAlpha: (alpha: number) => { actor.alpha = alpha; return actor; },
          setTint: (tint: number) => { actor.tint = tint; return actor; },
          setOrigin: (nextX: number, nextY: number) => { actor.originX = nextX; actor.originY = nextY; return actor; },
          setPosition: (nextX: number, nextY: number) => { actor.x = nextX; actor.y = nextY; return actor; },
          setTexture: (nextKey: string, frame: number) => { actor.key = nextKey; actor.frame = frame; return actor; },
        };
        this.actors.push(actor);
        return actor;
      },
      text: (x = 0, y = 0, label = '') => {
        const value = { x, y, label, visible: true, alpha: 1, depth: 0, destroy: vi.fn(), setText: vi.fn(),
          setOrigin: () => value,
          setDepth: (depth: number) => { value.depth = depth; return value; },
          setPosition: (nextX: number, nextY: number) => { value.x = nextX; value.y = nextY; return value; },
          setVisible: (visible: boolean) => { value.visible = visible; return value; },
          setAlpha: (alpha: number) => { value.alpha = alpha; return value; } };
        this.texts.push(value);
        return value;
      },
    };
  }

  class Vector2 {
    constructor(public x: number, public y: number) {}
    normalize() {
      const length = Math.hypot(this.x, this.y);
      if (length) { this.x /= length; this.y /= length; }
      return this;
    }
    scale(factor: number) {
      this.x *= factor;
      this.y *= factor;
      return this;
    }
  }

  return {
    default: {
      Scene,
      Scenes: { Events: { SHUTDOWN: 'shutdown', DESTROY: 'destroy', PAUSE: 'pause', RESUME: 'resume' } },
      Input: { Keyboard: { KeyCodes: { W: 87, A: 65, S: 83, D: 68, H: 72, T: 84, Q: 81, E: 69, R: 82, F: 70, G: 71, Z: 90, X: 88, SPACE: 32,
        UP: 38, DOWN: 40, LEFT: 37, RIGHT: 39 } } },
      Math: { Vector2, Clamp: (value: number, min: number, max: number) => Math.min(Math.max(value, min), max) },
    },
  };
});

import { PrototypeScene } from './PrototypeScene';
import { BATTLE_SCENE_ID, GameBridge, PROTOTYPE_SCENE_ID } from '../gameBridge';
import { BattleScene } from './BattleScene';
import { createDefaultBindings, rebindKeyboard } from '../../domain/keyBindings';
import { createBattleContext } from '../../domain/battleContext';
import { createFieldSnapshot } from '../../domain/fieldSnapshot';

type TestSceneView = {
  actors: Array<{ x: number; y: number; depth: number; frame: number; played: string[]; stopped: number }>;
  images: Array<{ x: number; y: number; key: string; frame: number; originY: number;
    depth: number; alpha: number; tint: number; destroy: ReturnType<typeof vi.fn> }>;
  rectangles: Array<{ x: number; y: number; setFillStyle: ReturnType<typeof vi.fn>; destroy: ReturnType<typeof vi.fn> }>;
  texts: Array<{ x: number; y: number; label: string; visible: boolean;
    setText: ReturnType<typeof vi.fn>; setPosition: (x: number, y: number) => object;
    setVisible: (visible: boolean) => object }>;
  ellipses: Array<{ x: number; y: number; depth: number; visible: boolean }>;
  tweenConfigs: Array<{ onComplete?: () => void }>;
  tweenStops: Array<ReturnType<typeof vi.fn>>;
  addedKeys: Array<{ code: number; isDown: boolean }>;
  removedCodes: number[];
  restartCount: number;
  restartData: unknown;
  scene: { pause: ReturnType<typeof vi.fn>; launch: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>; resume: ReturnType<typeof vi.fn> };
  events: { emit: (event: string) => void; listenerCount: (event: string) => number };
  input: { keyboard: unknown; activePointer: { worldX: number; worldY: number; pressed: boolean; rightPressed: boolean } };
  load: { tilemapTiledJSON: ReturnType<typeof vi.fn>; image: ReturnType<typeof vi.fn>;
    svg: ReturnType<typeof vi.fn>; spritesheet: ReturnType<typeof vi.fn>; audio: ReturnType<typeof vi.fn> };
  sound: { add: ReturnType<typeof vi.fn> };
  make: { tilemap: () => { widthInPixels?: number; heightInPixels?: number; addTilesetImage: () => object | null; createLayer: (name?: string) => object | null; getObjectLayer: () => object | null } };
  cameras: { main: { setBounds: ReturnType<typeof vi.fn>; startFollow: ReturnType<typeof vi.fn>;
    stopFollow: ReturnType<typeof vi.fn>; pan: ReturnType<typeof vi.fn>;
    resetFX: ReturnType<typeof vi.fn>; fadeOut: ReturnType<typeof vi.fn>; fadeIn: ReturnType<typeof vi.fn> } };
  delayedCalls: Array<{ callback: () => void; remove: ReturnType<typeof vi.fn> }>;
};

describe('PrototypeScene lifecycle', () => {
  it('loads the sample map and reports a missing ground layer', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    scene.preload();
    expect(view.load.tilemapTiledJSON).toHaveBeenCalledWith('sample-field', 'assets/maps/sample-field.json');
    expect(view.load.image).toHaveBeenCalledWith('field-tiles', 'assets/tiles/environment-ground-32.png');
    expect(view.load.spritesheet).toHaveBeenCalledWith('environment-objects',
      'assets/tiles/environment-objects-32.png', { frameWidth: 32, frameHeight: 32 });
    expect(view.load.image).toHaveBeenCalledWith('summer-camp-background',
      'assets/backgrounds/summer-camp-v2.png');
    expect(view.load.image).toHaveBeenCalledWith('first-field-background',
      'assets/backgrounds/first-field-v2.png');
    view.make.tilemap = () => ({ widthInPixels: 960, heightInPixels: 640, addTilesetImage: () => ({}), createLayer: () => null, getObjectLayer: () => null });
    expect(() => scene.create()).toThrow('missing the ground layer');
  });

  it('blocks a wall tile and allows movement along it', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    view.make.tilemap = () => ({
      widthInPixels: 960, heightInPixels: 640,
      getObjectLayer: () => ({ objects: [] }),
      addTilesetImage: () => ({}),
      createLayer: (name?: string) => name === 'collision'
        ? { getTileAtWorldXY: (x: number) => x >= 330 ? { index: 2 } : null }
        : { replaceByIndex: vi.fn() },
    });
    scene.create();
    expect(view.images[0]).toMatchObject({ key: 'first-field-background', x: 480, y: 320, depth: -1 });
    const actor = view.actors[0];
    view.addedKeys.find((key) => key.code === 68)!.isDown = true;
    view.addedKeys.find((key) => key.code === 87)!.isDown = true;
    scene.update(0, 16);
    expect(actor.x).toBe(320);
    expect(actor.y).toBeLessThan(180);
  });

  it('renders meadow terrain and animates the meadow water GIDs', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    const layers = new Map<string, { visible: boolean; alpha: number;
      replaceByIndex: ReturnType<typeof vi.fn> }>();
    view.make.tilemap = () => ({
      widthInPixels: 960, heightInPixels: 640,
      addTilesetImage: () => ({}),
      getObjectLayer: () => ({ objects: [] }),
      createLayer: (name?: string) => {
        const layer = { visible: true, alpha: 1, replaceByIndex: vi.fn(),
          setAlpha(alpha: number) { layer.alpha = alpha; return layer; }, getTileAtWorldXY: () => null };
        layers.set(name ?? '', layer);
        return layer;
      },
    });
    scene.init({ mapId: 'sample-field', spawnX: 320, spawnY: 180 });

    scene.create();

    expect(layers.get('ground')?.visible).toBe(true);
    expect(layers.get('ground')?.alpha).toBe(0.4);
    expect(layers.get('water')?.visible).toBe(true);
    expect(layers.get('water')?.alpha).toBe(0.56);
    expect(layers.get('collision')?.visible).toBe(false);
    expect((view.images[0] as unknown as { visible: boolean }).visible).toBe(true);

    scene.update(0, 300);
    expect(layers.get('water')?.replaceByIndex).toHaveBeenCalledWith(51, 52);
  });

  it('layers subtle forest tiles over the painted grove background', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    const layers = new Map<string, { visible: boolean; alpha: number }>();
    view.make.tilemap = () => ({
      widthInPixels: 1280, heightInPixels: 832,
      addTilesetImage: () => ({}),
      getObjectLayer: () => ({ objects: [] }),
      createLayer: (name?: string) => {
        const layer = { visible: true, alpha: 1, replaceByIndex: vi.fn(),
          setAlpha(alpha: number) { layer.alpha = alpha; return layer; }, getTileAtWorldXY: () => null };
        layers.set(name ?? '', layer);
        return layer;
      },
    });
    scene.init({ mapId: 'sample-grove', spawnX: 160, spawnY: 180 });

    scene.create();

    expect(layers.get('ground')?.visible).toBe(true);
    expect(layers.get('ground')?.alpha).toBe(0.28);
    expect(layers.get('water')?.visible).toBe(false);
    expect((view.images[0] as unknown as { visible: boolean }).visible).toBe(true);
  });

  it('moves an old checkpoint off a painted tree collision tile before movement starts', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    view.make.tilemap = () => ({
      widthInPixels: 960, heightInPixels: 640,
      getObjectLayer: () => ({ objects: [] }),
      addTilesetImage: () => ({}),
      createLayer: (name?: string) => name === 'collision'
        ? { getTileAtWorldXY: (x: number, y: number) =>
          x >= 288 && x < 320 && y >= 160 && y < 416 ? { index: 2 } : null }
        : { replaceByIndex: vi.fn() },
    });
    scene.create();
    expect(view.actors[0]).toMatchObject({ x: 336, y: 180 });
    expect((scene as unknown as { canOccupy: (x: number, y: number) => boolean })
      .canOccupy(304, 200)).toBe(false);
  });

  it('uses the map entrance if an old saved position is deep inside water', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    scene.init({ mapId: 'sample-field', spawnX: 100, spawnY: 200 });
    view.make.tilemap = () => ({
      widthInPixels: 960, heightInPixels: 640,
      getObjectLayer: () => ({ objects: [] }),
      addTilesetImage: () => ({}),
      createLayer: (name?: string) => name === 'collision'
        ? { getTileAtWorldXY: (x: number) => x < 300 ? { index: 2 } : null }
        : { replaceByIndex: vi.fn() },
    });
    scene.create();
    expect(view.actors[0]).toMatchObject({ x: 336, y: 180 });
  });

  it('reports a missing collision layer', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    view.make.tilemap = () => ({
      widthInPixels: 960, heightInPixels: 640,
      getObjectLayer: () => ({ objects: [] }),
      addTilesetImage: () => ({}),
      createLayer: (name?: string) => name === 'collision' ? null : { replaceByIndex: vi.fn() },
    });
    expect(() => scene.create()).toThrow('missing the collision layer');
  });
  it('plays directional frames while moving and keeps the last facing when idle', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings(), () => 'normal', () => 'gabumon');
    const view = scene as unknown as TestSceneView;
    scene.preload();
    expect(view.load.spritesheet).toHaveBeenCalledWith('adventure-player-friendship',
      'assets/sprites/adventure-player-friendship-views-v1.png', { frameWidth: 64, frameHeight: 64 });
    scene.create();
    const actor = view.actors[0];
    view.addedKeys.find((key) => key.code === 68)!.isDown = true;
    scene.update(0, 16);
    expect(actor).toMatchObject({ key: 'adventure-player-friendship' });
    expect(actor.played).toContain('adventure-player-friendship-walk-right');
    view.addedKeys.find((key) => key.code === 68)!.isDown = false;
    scene.update(0, 16);
    expect(actor.frame).toBe(12);
    expect(actor.stopped).toBeGreaterThan(0);
  });
  it('keeps the human player in front and moves Agumon as a separate field follower', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    scene.preload();
    expect(view.load.spritesheet).toHaveBeenCalledWith('field-walk-agumon',
      'assets/sprites/agumon-field-walk-v1.png', { frameWidth: 64, frameHeight: 64 });
    scene.create();
    const actor = view.actors[0];
    const partner = (view as unknown as { images: Array<{ key: string; x: number; y: number;
      frame: number; originY: number }> }).images.find((entry) => entry.key === 'field-walk-agumon')!;
    expect(actor).toMatchObject({ key: 'adventure-player-courage', originY: 58 / 64, frame: 0 });
    expect(partner).toMatchObject({ x: 320, y: 124, originY: 59 / 64, frame: 0 });
    expect(view.cameras.main.startFollow).toHaveBeenCalledWith(actor);
    view.addedKeys.find((key) => key.code === 68)!.isDown = true;
    for (let frame = 0; frame < 10; frame++) scene.update(0, 50);
    expect(actor.played).toContain('adventure-player-courage-walk-right');
    expect(partner.x).toBeGreaterThan(320);
    expect(partner.y).toBeGreaterThan(124);
    view.addedKeys.find((key) => key.code === 68)!.isDown = false;
    scene.update(0, 16);
    expect(actor.frame).toBe(12);
    expect(partner.frame).toBeGreaterThanOrEqual(0);
    view.events.emit('shutdown');
    expect((scene as unknown as { partnerFollower: unknown }).partnerFollower).toBeNull();
  });
  it('follows the actor inside map bounds and shuts down after camera teardown', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    scene.create();
    expect(view.cameras.main.setBounds).toHaveBeenCalledWith(0, 0, 960, 640);
    expect(view.cameras.main.startFollow).toHaveBeenCalledWith(view.actors[0]);
    view.events.emit('shutdown');
    expect(view.actors).toHaveLength(1);
  });
  it('sorts the actor by feet and reports a missing foreground layer', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    scene.create();
    expect(view.actors[0].depth).toBe(194);
    view.addedKeys.find((key) => key.code === 83)!.isDown = true;
    scene.update(0, 16);
    expect(view.actors[0].depth).toBeGreaterThan(194);
    const missing = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const missingView = missing as unknown as TestSceneView;
    const existing = missingView.make.tilemap;
    missingView.make.tilemap = () => ({ ...existing(), getObjectLayer: () => null });
    expect(() => missing.create()).toThrow('missing the foreground layer');
  });
  it('moves through a valid map exit once and ignores invalid targets', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    const existing = view.make.tilemap;
    view.make.tilemap = () => ({ ...existing(), getObjectLayer: (name?: string) => ({ objects: name === 'triggers' ? [
      { x: 350, y: 160, width: 32, height: 32, type: 'exit', properties: [
        { name: 'toMap', value: 'unknown' }, { name: 'spawnX', value: 320 }, { name: 'spawnY', value: 180 },
      ] },
      { x: 360, y: 160, width: 32, height: 32, type: 'exit', properties: [
        { name: 'toMap', value: 'sample-grove' }, { name: 'spawnX', value: 320 }, { name: 'spawnY', value: 180 },
      ] },
    ] : [] }) });
    scene.create();
    view.actors[0].x = 365;
    scene.update(0, 16);
    expect(view.restartData).toEqual({ mapId: 'sample-grove', spawnX: 320, spawnY: 180 });
    scene.update(0, 16);
    expect(view.restartCount).toBe(1);
  });
  it('rejects a map without triggers and accepts a destination spawn', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    const existing = view.make.tilemap;
    view.make.tilemap = () => ({ ...existing(), getObjectLayer: (name?: string) => name === 'triggers' ? null : { objects: [] } });
    expect(() => scene.create()).toThrow('missing the triggers layer');
    view.make.tilemap = existing;
    scene.init({ mapId: 'sample-grove', spawnX: 160, spawnY: 180 });
    scene.create();
    expect(view.actors.at(-1)?.x).toBe(160);
  });
  it('inspects a sealed forest passage without restarting the scene', () => {
    const bridge = new GameBridge();
    const onEvent = vi.fn();
    bridge.onEvent(onEvent);
    const scene = new PrototypeScene(bridge, createDefaultBindings(), () => 'normal',
      () => 'agumon', () => true);
    const view = scene as unknown as TestSceneView;
    const existing = view.make.tilemap;
    view.make.tilemap = () => ({ ...existing(), getObjectLayer: (name?: string) => ({ objects:
      name === 'triggers' ? [{ x: 300, y: 170, width: 32, height: 32, type: 'landmark',
        properties: [{ name: 'landmarkId', value: 'forest-sealed-pass' }] }] : [] }) });
    scene.create();
    const interact = view.addedKeys.find((key) => key.code === 84)!;
    interact.isDown = true;
    scene.update(0, 16);
    scene.update(0, 16);
    expect(onEvent.mock.calls.filter(([event]) => event.type === 'landmark-inspected')).toEqual([[{
      type: 'landmark-inspected', sceneId: PROTOTYPE_SCENE_ID, landmarkId: 'forest-sealed-pass',
    }]]);
    expect(view.restartCount).toBe(0);
  });
  it('restores a saved checkpoint on fresh init and lets an exit spawn override it', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings(),
      () => 'normal', () => 'agumon', () => false, () => 'grove-entry');
    const view = scene as unknown as TestSceneView;
    scene.init({});
    scene.create();
    expect(view.actors.at(-1)).toMatchObject({ x: 160, y: 180 });
    scene.init({ mapId: 'sample-field', spawnX: 320, spawnY: 180 });
    scene.create();
    expect(view.actors.at(-1)).toMatchObject({ x: 320, y: 180 });
  });
  it('interacts once per press with a nearby active NPC', () => {
    const bridge = new GameBridge();
    const onEvent = vi.fn();
    bridge.onEvent(onEvent);
    const scene = new PrototypeScene(bridge, createDefaultBindings(), () => 'normal',
      () => 'agumon', () => true);
    const view = scene as unknown as TestSceneView;
    const existing = view.make.tilemap;
    view.make.tilemap = () => ({ ...existing(), getObjectLayer: (name?: string) => ({ objects: name === 'actors' ? [
      { x: 320, y: 185, width: 20, height: 24, type: 'npc', properties: [{ name: 'roleId', value: 'courage' }] },
      { x: 320, y: 185, width: 20, height: 24, type: 'npc', properties: [{ name: 'roleId', value: 'friendship' }] },
    ] : [] }) });
    scene.create();
    const interact = view.addedKeys.find((key) => key.code === 84)!;
    interact.isDown = true;
    scene.update(0, 16);
    scene.update(0, 16);
    expect(onEvent).toHaveBeenCalledWith({ type: 'npc-interaction', sceneId: PROTOTYPE_SCENE_ID, roleId: 'friendship' });
    expect(onEvent.mock.calls.filter(([event]) => event.type === 'npc-interaction')).toHaveLength(1);
    bridge.sendCommand({ type: 'set-dialogue-active', sceneId: PROTOTYPE_SCENE_ID, active: true });
    interact.isDown = false;
    scene.update(0, 16);
    interact.isDown = true;
    scene.update(0, 16);
    expect(onEvent.mock.calls.filter(([event]) => event.type === 'npc-interaction')).toHaveLength(1);
    bridge.sendCommand({ type: 'set-dialogue-active', sceneId: PROTOTYPE_SCENE_ID, active: false });
    interact.isDown = false;
    scene.update(0, 16);
    interact.isDown = true;
    scene.update(0, 16);
    expect(onEvent.mock.calls.filter(([event]) => event.type === 'npc-interaction')).toHaveLength(2);
    const npcSprite = view.actors.find((actor) => actor.x === 330)!;
    bridge.sendCommand({ type: 'move-story-actor', sceneId: PROTOTYPE_SCENE_ID,
      actorRoleId: 'friendship', actor: 'npc', x: 380, y: 229 });
    interact.isDown = false;
    scene.update(0, 50);
    expect(npcSprite.x).toBeGreaterThan(330);
    expect((npcSprite as unknown as { key: string }).key).toBe('adventure-npc-friendship');
    expect(npcSprite.frame).toBeGreaterThanOrEqual(13);
    expect(npcSprite.frame).toBeLessThanOrEqual(15);
    bridge.sendCommand({ type: 'focus-story-actor', sceneId: PROTOTYPE_SCENE_ID,
      actorRoleId: 'friendship', actor: 'npc', durationMs: 650, holdMs: 450 });
    expect(view.cameras.main.stopFollow).toHaveBeenCalled();
    expect(view.cameras.main.pan).toHaveBeenCalledWith(npcSprite.x, expect.any(Number), 650, 'Sine.easeInOut', true);
    view.delayedCalls.at(-1)!.callback();
    expect(view.cameras.main.startFollow).toHaveBeenCalledTimes(2);
    bridge.sendCommand({ type: 'play-story-transition', sceneId: PROTOTYPE_SCENE_ID,
      color: 'black', durationMs: 300 });
    expect(view.cameras.main.fadeOut).toHaveBeenCalledWith(300, 0, 0, 0);
    view.delayedCalls.at(-1)!.callback();
    expect(view.cameras.main.fadeIn).toHaveBeenCalledWith(300, 0, 0, 0);
    bridge.sendCommand({ type: 'play-story-transition', sceneId: PROTOTYPE_SCENE_ID,
      color: 'white', durationMs: 300 });
    expect(view.cameras.main.fadeOut).toHaveBeenCalledWith(300, 255, 255, 255);
    bridge.sendCommand({ type: 'focus-story-actor', sceneId: PROTOTYPE_SCENE_ID,
      actorRoleId: 'friendship', actor: 'npc', durationMs: 650, holdMs: 450 });
    view.events.emit('shutdown');
    expect(view.delayedCalls.at(-1)!.remove).toHaveBeenCalledWith(false);
    expect(view.delayedCalls.at(-2)!.remove).toHaveBeenCalledWith(false);
  });
  it('collects the nearby field item once and omits it when already owned', () => {
    const bridge = new GameBridge();
    const onEvent = vi.fn();
    bridge.onEvent(onEvent);
    const scene = new PrototypeScene(bridge, createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    scene.create();
    const item = view.images.find((image) => image.key === 'item-field-signal')!;
    expect(item).toMatchObject({ x: 345, y: 190 });
    const interact = view.addedKeys.find((key) => key.code === 84)!;
    interact.isDown = true;
    scene.update(0, 16);
    expect(onEvent).toHaveBeenCalledWith({ type: 'item-collected', sceneId: PROTOTYPE_SCENE_ID,
      itemId: 'field-signal' });
    expect(item.destroy).toHaveBeenCalledOnce();
    interact.isDown = false;
    scene.update(0, 16);
    interact.isDown = true;
    scene.update(0, 16);
    expect(onEvent.mock.calls.filter(([event]) => event.type === 'item-collected')).toHaveLength(1);
    const owned = new PrototypeScene(new GameBridge(), createDefaultBindings(), () => 'normal',
      () => 'agumon', () => true);
    const ownedView = owned as unknown as TestSceneView;
    owned.create();
    expect(ownedView.images.some((image) => image.key === 'item-field-signal')).toBe(false);
  });
  it('talks to a closer NPC instead of taking an item behind them', () => {
    const bridge = new GameBridge();
    const onEvent = vi.fn();
    bridge.onEvent(onEvent);
    const scene = new PrototypeScene(bridge, createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    const originalTilemap = view.make.tilemap;
    view.make.tilemap = () => ({ ...originalTilemap(), getObjectLayer: (name?: string) => ({
      objects: name === 'actors' ? [{ x: 320, y: 181, width: 20, height: 24,
        type: 'npc', properties: [{ name: 'roleId', value: 'friendship' }] }] : [],
    }) });
    scene.create();
    view.actors[1].y = 202;
    const interact = view.addedKeys.find((key) => key.code === 84)!;
    interact.isDown = true;
    scene.update(0, 16);
    expect(onEvent).toHaveBeenCalledWith({ type: 'npc-interaction', sceneId: PROTOTYPE_SCENE_ID,
      roleId: 'friendship' });
    expect(onEvent).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'item-collected' }));
  });
  it('omits a replaced NPC and ignores commands for that inactive role', () => {
    const bridge = new GameBridge();
    const scene = new PrototypeScene(bridge, createDefaultBindings(), () => 'normal', () => 'gabumon');
    const view = scene as unknown as TestSceneView;
    const existing = view.make.tilemap;
    view.make.tilemap = () => ({ ...existing(), getObjectLayer: (name?: string) => ({ objects: name === 'actors' ? [
      { x: 300, y: 185, width: 20, height: 24, type: 'npc', properties: [{ name: 'roleId', value: 'courage' }] },
      { x: 400, y: 185, width: 20, height: 24, type: 'npc', properties: [{ name: 'roleId', value: 'friendship' }] },
    ] : [] }) });
    scene.create();
    expect(view.actors.some((actor) => actor.x === 310 && (actor as { key?: string }).key === 'adventure-npc-courage')).toBe(true);
    expect(view.actors.some((actor) => actor.x === 410)).toBe(false);
    bridge.sendCommand({ type: 'move-story-actor', sceneId: PROTOTYPE_SCENE_ID,
      actorRoleId: 'friendship', actor: 'npc', x: 450, y: 209 });
    bridge.sendCommand({ type: 'focus-story-actor', sceneId: PROTOTYPE_SCENE_ID,
      actorRoleId: 'friendship', actor: 'npc', durationMs: 650, holdMs: 0 });
    scene.update(0, 50);
    expect(view.actors.some((actor) => actor.x === 410)).toBe(false);
    expect(view.cameras.main.pan).not.toHaveBeenCalled();
  });
  it('reports a missing actors layer', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    const existing = view.make.tilemap;
    view.make.tilemap = () => ({ ...existing(), getObjectLayer: (name?: string) => name === 'actors' ? null : { objects: [] } });
    expect(() => scene.create()).toThrow('missing the actors layer');
  });
  it('reports a missing monster patrol layer', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    const existing = view.make.tilemap;
    view.make.tilemap = () => ({ ...existing(), getObjectLayer: (name?: string) => name === 'monsters' ? null : { objects: [] } });
    expect(() => scene.create()).toThrow('missing the monsters layer');
  });
  it('reports a missing water layer', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    const existing = view.make.tilemap;
    view.make.tilemap = () => ({ ...existing(), createLayer: (name?: string) => name === 'water' ? null : {} });
    expect(() => scene.create()).toThrow('missing the water layer');
  });
  it('moves the player shadow and reports a missing lighting layer', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    scene.create();
    const shadow = view.ellipses.at(-2)!;
    view.addedKeys.find((key) => key.code === 68)!.isDown = true;
    scene.update(0, 16);
    expect(shadow.x).toBe(view.actors[0].x);
    expect(shadow.depth).toBe(view.actors[0].depth - 1);
    const missing = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const missingView = missing as unknown as TestSceneView;
    const existing = missingView.make.tilemap;
    missingView.make.tilemap = () => ({ ...existing(), getObjectLayer: (name?: string) => name === 'lighting' ? null : { objects: [] } });
    expect(() => missing.create()).toThrow('missing the lighting layer');
  });
  it('emits monster contact once per cooldown window', () => {
    const bridge = new GameBridge();
    const onEvent = vi.fn();
    bridge.onEvent(onEvent);
    const scene = new PrototypeScene(bridge, createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    const existing = view.make.tilemap;
    view.make.tilemap = () => ({ ...existing(), getObjectLayer: (name?: string) => ({ objects: name === 'monsters' ? [
      { x: 320, y: 170, width: 20, height: 20, properties: [
        { name: 'monsterId', value: 'roamer-001' }, { name: 'minX', value: 320 },
        { name: 'maxX', value: 400 }, { name: 'speed', value: 40 },
      ] },
    ] : [] }) });
    scene.create();
    scene.update(0, 16);
    scene.update(0, 1000);
    expect(onEvent.mock.calls.filter(([event]) => event.type === 'encounter')).toHaveLength(1);
    expect(onEvent.mock.calls.find(([event]) => event.type === 'encounter')?.[0].snapshot)
      .toMatchObject({ schemaVersion: 1, mapId: 'sample-field', position: { x: 320, y: 180 } });
    expect(view.scene.pause).toHaveBeenCalledOnce();
    expect(view.scene.launch).toHaveBeenCalledWith(BATTLE_SCENE_ID,
      expect.objectContaining({ encounterId: 'roamer-001', difficulty: 'normal' }));
    scene.update(0, 500);
    expect(onEvent.mock.calls.filter(([event]) => event.type === 'encounter')).toHaveLength(2);
  });
  it('releases scene references on shutdown and binds new ones after restart', () => {
    const bridge = new GameBridge();
    const onEvent = vi.fn();
    bridge.onEvent(onEvent);
    const scene = new PrototypeScene(bridge, createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    scene.create();
    expect(onEvent).toHaveBeenLastCalledWith({ type: 'map-entered', sceneId: PROTOTYPE_SCENE_ID,
      mapId: 'sample-field' });
    const firstActor = view.actors[0];
    view.addedKeys.find((key) => key.code === 68)!.isDown = true;
    scene.update(0, 16);
    expect(firstActor.x).toBeGreaterThan(320);

    const movedX = firstActor.x;
    view.addedKeys.find((key) => key.code === 37)!.isDown = true;
    scene.update(0, 16);
    expect(firstActor.x).toBe(movedX);
    view.addedKeys.find((key) => key.code === 68)!.isDown = false;
    view.addedKeys.find((key) => key.code === 37)!.isDown = false;
    view.addedKeys.find((key) => key.code === 39)!.isDown = true;
    scene.update(0, 16);
    expect(firstActor.x).toBeGreaterThan(movedX);

    bridge.sendCommand({ type: 'restart-scene', sceneId: PROTOTYPE_SCENE_ID });
    expect(view.restartCount).toBe(1);

    view.events.emit('shutdown');
    expect(view.removedCodes).toContain(68);
    expect(view.events.listenerCount('destroy')).toBe(0);
    expect(onEvent).toHaveBeenLastCalledWith({ type: 'scene-stopped', sceneId: PROTOTYPE_SCENE_ID });
    bridge.sendCommand({ type: 'restart-scene', sceneId: PROTOTYPE_SCENE_ID });
    expect(view.restartCount).toBe(1);
    const stoppedX = firstActor.x;
    scene.update(0, 16);
    expect(firstActor.x).toBe(stoppedX);

    scene.create();
    expect(onEvent).toHaveBeenLastCalledWith({ type: 'map-entered', sceneId: PROTOTYPE_SCENE_ID,
      mapId: 'sample-field' });
    expect(view.actors).toHaveLength(2);
    view.addedKeys.filter((key) => key.code === 68).at(-1)!.isDown = true;
    scene.update(0, 16);
    expect(view.actors[1].x).toBeGreaterThan(320);
    expect(firstActor.x).toBe(stoppedX);
  });

  it('handles a missing keyboard and direct destroy without stale updates', () => {
    const scene = new PrototypeScene(new GameBridge(), createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    view.input.keyboard = null;
    scene.create();
    expect(() => scene.update(0, 16)).not.toThrow();
    view.events.emit('destroy');
    expect(view.events.listenerCount('shutdown')).toBe(0);
    expect(() => scene.update(0, 16)).not.toThrow();
  });

  it('applies a new movement binding while running and preserves it after restart', () => {
    const bridge = new GameBridge();
    const scene = new PrototypeScene(bridge, createDefaultBindings());
    const view = scene as unknown as TestSceneView;
    scene.create();

    const result = rebindKeyboard(createDefaultBindings(), 'moveRight', 0, 'H');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    bridge.sendCommand({ type: 'set-bindings', sceneId: PROTOTYPE_SCENE_ID, bindings: result.bindings });
    expect(view.removedCodes).toContain(68);

    const actor = view.actors[0];
    view.addedKeys.find((key) => key.code === 68)!.isDown = true;
    const startX = actor.x;
    scene.update(0, 16);
    expect(actor.x).toBe(startX);
    view.addedKeys.find((key) => key.code === 72)!.isDown = true;
    scene.update(0, 16);
    expect(actor.x).toBeGreaterThan(startX);

    view.events.emit('shutdown');
    scene.create();
    expect(view.addedKeys.filter((key) => key.code === 72)).toHaveLength(2);
  });
});

it('starts a battle scene from a validated context', () => {
  const bridge = new GameBridge();
  const onEvent = vi.fn();
  bridge.onEvent(onEvent);
  const scene = new BattleScene(bridge, createDefaultBindings());
  expect(() => scene.init({})).toThrow('valid BattleContext');
  scene.init({ schemaVersion: 1, arenaId: 'sample-arena', encounterId: 'roamer-001',
    enemyIds: ['roamer'], difficulty: 'hard', field: {
      schemaVersion: 1, mapId: 'sample-field', position: { x: 320, y: 180 }, facing: 'down',
      monsterPositions: {}, encounterCooldowns: {},
    } });
  scene.create();
  expect(onEvent).toHaveBeenCalledWith({ type: 'battle-ready', sceneId: BATTLE_SCENE_ID,
    encounterId: 'roamer-001', difficulty: 'hard', companionRoleIds: [] });
  const view = scene as unknown as TestSceneView;
  const player = view.rectangles[0];
  view.addedKeys.find((key) => key.code === 68)!.isDown = true;
  scene.update(0, 16);
  expect(player.x).toBeGreaterThan(180);
  view.addedKeys.find((key) => key.code === 68)!.isDown = false;
  view.input.activePointer.worldX = 300;
  view.input.activePointer.worldY = 200;
  view.addedKeys.find((key) => key.code === 87)!.isDown = true;
  scene.update(0, 16);
  const battlePartner = view.actors.find((actor) => (actor as { key?: string }).key === 'field-walk-agumon');
  expect(battlePartner?.frame).toBeGreaterThanOrEqual(4);
  expect(battlePartner?.frame).toBeLessThan(8);
  view.addedKeys.find((key) => key.code === 87)!.isDown = false;
  player.x = 410;
  view.input.activePointer.worldX = 300;
  view.input.activePointer.worldY = 80;
  view.input.activePointer.pressed = true;
  view.addedKeys.find((key) => key.code === 68)!.isDown = true;
  scene.update(0, 16);
  view.addedKeys.find((key) => key.code === 68)!.isDown = false;
  expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ type: 'battle-hud',
    view: expect.objectContaining({ enemy: expect.objectContaining({ current: 42, max: 42 }) }) }));
  expect(view.actors.filter((actor) => (actor as { key?: string }).key === 'fx-impact-flash')).toHaveLength(0);
  view.input.activePointer.pressed = false;
  view.addedKeys.find((key) => key.code === 90)!.isDown = true;
  scene.update(0, 16);
  view.addedKeys.find((key) => key.code === 90)!.isDown = false;
  expect(view.rectangles[1].setFillStyle).toHaveBeenCalledWith(0xf7bb5a);
  expect(view.ellipses.at(-1)?.visible).toBe(true);
  expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ type: 'battle-hud',
    view: expect.objectContaining({ enemy: expect.objectContaining({ current: 32, max: 42 }) }) }));
  view.input.activePointer.rightPressed = true;
  scene.update(0, 50);
  view.input.activePointer.rightPressed = false;
  view.addedKeys.find((key) => key.code === 88)!.isDown = true;
  scene.update(0, 50);
  view.addedKeys.find((key) => key.code === 88)!.isDown = false;
  for (let frame = 0; frame < 3; frame += 1) scene.update(0, 50);
  expect((view.actors.find((actor) => (actor as { key?: string }).key === 'fx-cool-flash') as
    typeof view.actors[number] & { destroy: ReturnType<typeof vi.fn> }).destroy).toHaveBeenCalledOnce();
  view.addedKeys.find((key) => key.code === 81)!.isDown = true;
  scene.update(0, 16);
  view.addedKeys.find((key) => key.code === 81)!.isDown = false;
  scene.update(0, 200);
  expect(onEvent).toHaveBeenCalledWith({ type: 'battle-skill', sceneId: BATTLE_SCENE_ID,
    skillId: 'ember-burst', phase: 'resolved' });
  for (let frame = 0; frame < 30; frame += 1) scene.update(0, 50);
  expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ type: 'battle-hud',
    view: expect.objectContaining({ player: expect.objectContaining({ current: 91, max: 100 }) }) }));
  player.x = 260;
  player.y = 100;
  view.addedKeys.find((key) => key.code === 32)!.isDown = true;
  scene.update(0, 16);
  expect(player.x).toBeGreaterThan(260);
  expect(player.x).toBeLessThanOrEqual(290);
  bridge.sendCommand({ type: 'leave-battle', sceneId: BATTLE_SCENE_ID, mode: 'return' });
  expect(view.scene.stop).not.toHaveBeenCalled();
  bridge.sendCommand({ type: 'leave-battle', sceneId: BATTLE_SCENE_ID, mode: 'flee' });
  expect(view.scene.stop).toHaveBeenCalledWith(BATTLE_SCENE_ID);
  expect(view.scene.resume).toHaveBeenCalledWith(PROTOTYPE_SCENE_ID);
  expect(onEvent).toHaveBeenCalledWith({ type: 'battle-left', sceneId: BATTLE_SCENE_ID, reason: 'fled' });
  view.events.emit('shutdown');
  expect(view.removedCodes).toContain(68);
  expect(view.removedCodes).toContain(90);
  expect(view.removedCodes).toContain(88);
  const stoppedX = player.x;
  scene.update(0, 16);
  expect(player.x).toBe(stoppedX);
});

it('launches Baby Flame after casting and applies damage only when its projectile lands', () => {
  const scene = new BattleScene(new GameBridge(), createDefaultBindings());
  const field = createFieldSnapshot('sample-field', { x: 320, y: 180 }, 'right', new Map(), new Map());
  scene.init(createBattleContext('roamer-001', 'normal', field));
  scene.preload();
  const view = scene as unknown as TestSceneView & { enemyHealth: { current: number } };
  expect(view.load.spritesheet).toHaveBeenCalledWith('fx-warm-flash',
    'assets/effects/warm-flash-frames.png', { frameWidth: 64, frameHeight: 64 });
  scene.create();
  view.rectangles[0].x = 380;
  view.addedKeys.find((key) => key.code === 68)!.isDown = true;
  view.input.activePointer.worldX = 460;
  view.input.activePointer.worldY = 180;
  view.addedKeys.find((key) => key.code === 81)!.isDown = true;
  scene.update(0, 16);
  expect(view.enemyHealth.current).toBe(30);
  view.addedKeys.find((key) => key.code === 81)!.isDown = false;
  scene.update(0, 200);
  expect(view.enemyHealth.current).toBe(30);
  expect(view.actors.some((actor) => (actor as { key?: string }).key === 'fx-warm-flash')).toBe(true);
  for (let i = 0; i < 8 && view.enemyHealth.current === 30; i++) scene.update(0, 50);
  expect(view.enemyHealth.current).toBeLessThan(30);
  expect((view as unknown as { texts: Array<{ label: string }> }).texts.some((entry) => /^-\d+$/.test(entry.label))).toBe(true);
  view.events.emit('shutdown');
  expect((view.actors.find((actor) => (actor as { key?: string }).key === 'fx-warm-flash') as
    typeof view.actors[number] & { destroy: ReturnType<typeof vi.fn> }).destroy).toHaveBeenCalled();
});

it('lets a rapid shot miss and removes the projectile at its range limit', () => {
  const scene = new BattleScene(new GameBridge(), createDefaultBindings());
  const field = createFieldSnapshot('sample-field', { x: 320, y: 180 }, 'right', new Map(), new Map());
  scene.init(createBattleContext('roamer-001', 'normal', field));
  scene.create();
  const view = scene as unknown as TestSceneView & { enemyHealth: { current: number } };
  view.addedKeys.find((key) => key.code === 87)!.isDown = true;
  view.input.activePointer.worldX = 180;
  view.input.activePointer.worldY = 90;
  view.addedKeys.find((key) => key.code === 82)!.isDown = true;
  scene.update(0, 16);
  view.addedKeys.find((key) => key.code === 82)!.isDown = false;
  scene.update(0, 100);
  const shot = view.actors.find((actor) => (actor as { key?: string; frame: number }).key === 'fx-cool-flash'
    && (actor as { frame: number }).frame === 1) as typeof view.actors[number] & { destroy: ReturnType<typeof vi.fn> };
  expect(shot).toBeDefined();
  for (let i = 0; i < 20; i++) scene.update(0, 50);
  expect(view.enemyHealth.current).toBe(30);
  expect(shot.destroy).toHaveBeenCalledOnce();
  view.events.emit('shutdown');
});

it('advances boss phases, resolves victory once, and returns to the field', () => {
  const bridge = new GameBridge();
  const onEvent = vi.fn();
  bridge.onEvent(onEvent);
  const scene = new BattleScene(bridge, createDefaultBindings());
  scene.init({ schemaVersion: 1, arenaId: 'sample-arena', encounterId: 'boss-001',
    enemyIds: ['guardian'], difficulty: 'normal', field: {
      schemaVersion: 1, mapId: 'sample-grove', position: { x: 700, y: 430 }, facing: 'right',
      monsterPositions: {}, encounterCooldowns: {},
    } });
  scene.preload();
  scene.create();
  const view = scene as unknown as TestSceneView & { applyEnemyDamage: (attack: number) => void;
    playerWalk: { direction: 'up' | 'down' | 'left' | 'right' } };
  expect(view.load.image).toHaveBeenCalledWith('forest-battle-arena',
    'assets/backgrounds/forest-battle-arena-v2.png');
  expect(view.load.image).toHaveBeenCalledWith('forest-battle-foreground',
    'assets/backgrounds/forest-battle-foreground-v2.png');
  expect(view.load.image).toHaveBeenCalledWith('forest-boss-clearing',
    'assets/backgrounds/forest-boss-clearing-v1.png');
  expect(view.images.find((image) => image.key === 'forest-boss-clearing'))
    .toMatchObject({ x: 0, y: 0, depth: -10 });
  expect(view.images.find((image) => image.key === 'forest-battle-foreground'))
    .toMatchObject({ x: 0, y: 0, depth: 3 });
  expect(view.cameras.main.setBounds).toHaveBeenCalledWith(0, 0, 640, 360);
  expect(view.load.spritesheet).toHaveBeenCalledWith('partner-greymon-adventure',
    'assets/sprites/greymon-adventure-views-v1.png', { frameWidth: 96, frameHeight: 96 });
  expect(view.load.spritesheet).toHaveBeenCalledWith('field-walk-greymon',
    'assets/sprites/greymon-field-walk-v1.png', { frameWidth: 96, frameHeight: 96 });
  expect(view.rectangles[0]).toMatchObject({ visible: false });
  expect(view.actors.at(-1)).toMatchObject({ key: 'field-walk-agumon', originY: 59 / 64 });
  expect(onEvent).toHaveBeenCalledWith({ type: 'boss-phase', sceneId: BATTLE_SCENE_ID, phase: 1 });
  bridge.sendCommand({ type: 'set-battle-level', sceneId: BATTLE_SCENE_ID, level: 2 });
  expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ type: 'battle-hud',
    view: expect.objectContaining({ player: { current: 108, max: 108, level: 2, formId: 'agumon' } }) }));
  view.playerWalk.direction = 'up';
  bridge.sendCommand({ type: 'set-battle-form', sceneId: BATTLE_SCENE_ID, formId: 'greymon', mode: 'transition' });
  const evolutionFx = view.actors.at(-1) as typeof view.actors[number] & { key: string; destroy: ReturnType<typeof vi.fn> };
  expect(evolutionFx.key).toBe('fx-evolution-courage');
  expect(onEvent).toHaveBeenCalledWith({ type: 'form-transition', sceneId: BATTLE_SCENE_ID,
    formId: 'greymon', phase: 'started' });
  const playerX = view.rectangles[0].x;
  view.addedKeys.find((key) => key.code === 68)!.isDown = true;
  scene.update(0, 50);
  expect(view.rectangles[0].x).toBe(playerX);
  const evolutionActor = view.actors.find((actor) => (actor as { key?: string }).key === 'field-walk-agumon')!;
  expect(evolutionActor)
    .toMatchObject({ key: 'field-walk-agumon' });
  for (let i = 0; i < 9; i++) scene.update(0, 50);
  expect(evolutionActor).toMatchObject({ key: 'partner-greymon-adventure', frame: 1 });
  for (let i = 0; i < 12; i++) scene.update(0, 50);
  expect(view.rectangles[0].setFillStyle).toHaveBeenCalledWith(0xe36e46);
  expect(view.actors.find((actor) => (actor as { key?: string }).key === 'field-walk-greymon'))
    .toMatchObject({ key: 'field-walk-greymon', frame: 4, originY: 91 / 96 });
  expect(evolutionFx.destroy).toHaveBeenCalledOnce();
  expect(onEvent).toHaveBeenCalledWith({ type: 'form-transition', sceneId: BATTLE_SCENE_ID,
    formId: 'greymon', phase: 'completed' });
  expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ type: 'battle-hud',
    view: expect.objectContaining({ player: { current: 132, max: 132, level: 2, formId: 'greymon' } }) }));
  bridge.sendCommand({ type: 'set-battle-form', sceneId: BATTLE_SCENE_ID, formId: 'greymon', mode: 'transition' });
  expect(view.sound.add).toHaveBeenCalledTimes(1);
  bridge.sendCommand({ type: 'set-battle-form', sceneId: BATTLE_SCENE_ID, formId: 'agumon', mode: 'transition' });
  view.events.emit('pause');
  expect(view.sound.add.mock.results[1].value.pause).toHaveBeenCalledOnce();
  view.events.emit('resume');
  expect(view.sound.add.mock.results[1].value.resume).toHaveBeenCalledOnce();
  for (let i = 0; i < 22; i++) scene.update(0, 50);
  expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ type: 'battle-hud',
    view: expect.objectContaining({ player: { current: 108, max: 108, level: 2, formId: 'agumon' } }) }));
  bridge.sendCommand({ type: 'set-battle-form', sceneId: BATTLE_SCENE_ID, formId: 'greymon', mode: 'sync' });
  view.addedKeys.find((key) => key.code === 68)!.isDown = false;
  view.addedKeys.find((key) => key.code === 70)!.isDown = true;
  scene.update(0, 16);
  expect(onEvent).toHaveBeenCalledWith({ type: 'form-request', sceneId: BATTLE_SCENE_ID, action: 'evolve' });
  view.addedKeys.find((key) => key.code === 81)!.isDown = true;
  scene.update(0, 16);
  expect(onEvent).toHaveBeenCalledWith({ type: 'battle-skill', sceneId: BATTLE_SCENE_ID,
    skillId: 'mega-flame', phase: 'casting' });
  view.applyEnemyDamage(50);
  expect(onEvent).toHaveBeenCalledWith({ type: 'boss-phase', sceneId: BATTLE_SCENE_ID, phase: 2 });
  expect(onEvent).toHaveBeenCalledWith({ type: 'boss-crisis', sceneId: BATTLE_SCENE_ID });
  bridge.sendCommand({ type: 'resolve-boss-crisis', sceneId: BATTLE_SCENE_ID });
  view.applyEnemyDamage(50);
  view.applyEnemyDamage(50);
  expect(onEvent).toHaveBeenCalledWith({ type: 'boss-phase', sceneId: BATTLE_SCENE_ID, phase: 3 });
  view.applyEnemyDamage(50);
  view.applyEnemyDamage(50);
  expect(onEvent.mock.calls.filter(([event]) => event.type === 'battle-ended')).toEqual([
    [{ type: 'battle-ended', sceneId: BATTLE_SCENE_ID, encounterId: 'boss-001', outcome: 'victory' }],
  ]);
  expect(view.images.find((image) => image.key === 'digimon-kuwagamon-project'))
    .toMatchObject({ visible: false });
  bridge.sendCommand({ type: 'leave-battle', sceneId: BATTLE_SCENE_ID, mode: 'return' });
  expect(view.scene.stop).toHaveBeenCalledWith(BATTLE_SCENE_ID);
  expect(view.scene.resume).toHaveBeenCalledWith(PROTOTYPE_SCENE_ID);
  view.events.emit('shutdown');
  expect(view.events.listenerCount('pause')).toBe(0);
});

it('cleans an unfinished evolution when leaving battle and restores the saved form without replay', () => {
  const bridge = new GameBridge();
  const scene = new BattleScene(bridge, createDefaultBindings());
  const field = createFieldSnapshot('sample-field', { x: 320, y: 180 }, 'right', new Map(), new Map());
  scene.init(createBattleContext('roamer-001', 'normal', field));
  scene.create();
  const view = scene as unknown as TestSceneView;
  bridge.sendCommand({ type: 'set-battle-form', sceneId: BATTLE_SCENE_ID,
    formId: 'greymon', mode: 'transition', volume: 0.3 });
  const effect = view.actors.at(-1) as typeof view.actors[number] & { destroy: ReturnType<typeof vi.fn> };
  const sound = view.sound.add.mock.results[0].value;
  expect(view.sound.add).toHaveBeenCalledWith('evolution-courage', { volume: 0.3 });
  scene.update(0, 250);
  bridge.sendCommand({ type: 'leave-battle', sceneId: BATTLE_SCENE_ID, mode: 'flee' });
  view.events.emit('shutdown');
  expect(effect.destroy).toHaveBeenCalledOnce();
  expect(sound.stop).toHaveBeenCalledOnce();
  expect(sound.destroy).toHaveBeenCalledOnce();
  expect(view.events.listenerCount('pause')).toBe(0);
  scene.update(0, 1200);
  expect(view.scene.stop).toHaveBeenCalledWith(BATTLE_SCENE_ID);
});

it('creates one field follower for a joined NPC team and removes it on leave', () => {
  const bridge = new GameBridge();
  const scene = new PrototypeScene(bridge, createDefaultBindings());
  const view = scene as unknown as TestSceneView;
  scene.create();
  bridge.sendCommand({ type: 'sync-field-companions', sceneId: PROTOTYPE_SCENE_ID,
    joinedRoleIds: ['courage', 'friendship'] });
  const follower = view.images.find((sprite) => sprite.x === 288 && sprite.y === 180)!;
  expect(follower).toBeDefined();
  expect(follower.key).toBe('field-walk-gabumon');
  bridge.sendCommand({ type: 'sync-field-companions', sceneId: PROTOTYPE_SCENE_ID,
    joinedRoleIds: ['friendship'] });
  expect(follower.destroy).not.toHaveBeenCalled();
  view.actors[0].x = 420;
  scene.update(0, 50);
  expect(follower.x).toBeGreaterThan(288);
  bridge.sendCommand({ type: 'sync-field-companions', sceneId: PROTOTYPE_SCENE_ID,
    joinedRoleIds: [] });
  expect(follower.destroy).toHaveBeenCalledOnce();
  view.events.emit('shutdown');
});

it('keeps a joined partner following through stationary NPCs', () => {
  const bridge = new GameBridge();
  const scene = new PrototypeScene(bridge, createDefaultBindings());
  const view = scene as unknown as TestSceneView;
  const existing = view.make.tilemap;
  view.make.tilemap = () => ({ ...existing(), getObjectLayer: (name?: string) => ({ objects: name === 'actors' ? [
    { x: 326, y: 164, width: 20, height: 24,
      properties: [{ name: 'roleId', value: 'friendship' }] },
    { x: 530, y: 164, width: 20, height: 24,
      properties: [{ name: 'roleId', value: 'love' }] },
  ] : [] }) });
  scene.create();
  bridge.sendCommand({ type: 'sync-field-companions', sceneId: PROTOTYPE_SCENE_ID,
    joinedRoleIds: ['friendship'] });
  view.actors.find((actor) => (actor as { key?: string }).key === 'adventure-player-courage')!.x = 686;
  for (let frame = 0; frame < 180; frame++) scene.update(0, 16);
  expect(view.images.find((image) => image.key === 'field-walk-gabumon')?.x).toBeGreaterThan(550);
  view.events.emit('shutdown');
});

it('uses the selected partner and mapped enemy art without exposing collision rectangles', () => {
  const bridge = new GameBridge();
  const scene = new PrototypeScene(bridge, createDefaultBindings(), () => 'normal', () => 'piyomon');
  const view = scene as unknown as TestSceneView;
  const existing = view.make.tilemap;
  view.make.tilemap = () => ({ ...existing(), getObjectLayer: (name?: string) => ({ objects: name === 'monsters' ? [
    { x: 500, y: 200, width: 20, height: 20, properties: [
      { name: 'monsterId', value: 'roamer-001' }, { name: 'minX', value: 490 },
      { name: 'maxX', value: 510 }, { name: 'speed', value: 20 },
    ] },
  ] : [] }) });
  scene.preload();
  scene.create();
  expect(view.load.spritesheet).toHaveBeenCalledWith('digimon-kuwagamon-project',
    'assets/sprites/kuwagamon-views-v2.png', { frameWidth: 160, frameHeight: 160 });
  expect(view.images.some((image) => image.key === 'field-walk-piyomon')).toBe(true);
  expect(view.images.some((image) => image.key === 'field-walk-gazimon-v2')).toBe(true);
  expect(view.rectangles.some((rectangle) => rectangle.x === 500 && rectangle.y === 210)).toBe(false);
  view.events.emit('shutdown');
});

it('renders a non-Agumon player and the mapped Kuwagamon boss in battle', () => {
  const bridge = new GameBridge();
  const onEvent = vi.fn();
  bridge.onEvent(onEvent);
  const scene = new BattleScene(bridge, createDefaultBindings());
  const field = createFieldSnapshot('sample-grove', { x: 700, y: 430 }, 'right', new Map(), new Map());
  scene.init(createBattleContext('boss-001', 'normal', field, 'piyomon', new Set(['friendship'])));
  scene.create();
  const view = scene as unknown as TestSceneView;
  expect(view.actors.at(-1)).toMatchObject({ key: 'field-walk-piyomon' });
  expect(view.images.some((image) => image.key === 'digimon-kuwagamon-project')).toBe(true);
  expect(view.images.some((image) => image.key === 'digimon-gabumon-project')).toBe(true);
  expect(view.rectangles[0]).toMatchObject({ visible: false });
  expect(view.rectangles[1]).toMatchObject({ visible: false });
  expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ type: 'battle-hud',
    view: expect.objectContaining({ player: expect.objectContaining({ formId: 'piyomon' }) }) }));
  view.events.emit('shutdown');
});

it('creates battle party sprites from the validated two-companion context', () => {
  const bridge = new GameBridge();
  const onEvent = vi.fn();
  bridge.onEvent(onEvent);
  const scene = new BattleScene(bridge, createDefaultBindings());
  const field = createFieldSnapshot('sample-field', { x: 320, y: 180 }, 'down', new Map(), new Map());
  scene.init(createBattleContext('roamer-001', 'normal', field, 'agumon',
    new Set(['friendship', 'love', 'knowledge'])));
  scene.create();
  const view = scene as unknown as TestSceneView;
  expect(view.rectangles.filter((sprite) => sprite.x === 150 && [230, 262].includes(sprite.y)))
    .toHaveLength(2);
  expect(view.images.filter((sprite) => ['digimon-gabumon-project', 'digimon-piyomon-fan']
    .includes(sprite.key))).toHaveLength(2);
  bridge.sendCommand({ type: 'set-companion-growth', sceneId: BATTLE_SCENE_ID,
    flags: ['first-contact-complete'] });
  expect(onEvent).toHaveBeenCalledWith({ type: 'companion-health', sceneId: BATTLE_SCENE_ID,
    members: [{ roleId: 'friendship', current: 70, max: 70, level: 2, formId: 'gabumon', affinity: 0 },
      { roleId: 'love', current: 50, max: 50, level: 1, formId: 'piyomon', affinity: 0 }] });
  bridge.sendCommand({ type: 'set-companion-forms', sceneId: BATTLE_SCENE_ID,
    unlocked: { gabumon: ['gabumon', 'garurumon'] } });
  expect(onEvent).toHaveBeenCalledWith({ type: 'companion-health', sceneId: BATTLE_SCENE_ID,
    members: [{ roleId: 'friendship', current: 70, max: 70, level: 2, formId: 'garurumon', affinity: 0 },
      { roleId: 'love', current: 50, max: 50, level: 1, formId: 'piyomon', affinity: 0 }] });
  scene.update(0, 16);
  expect((scene as unknown as { companions: Array<{ targetId: string | null }> }).companions
    .map((companion) => companion.targetId)).toEqual(['roamer', 'roamer']);
  bridge.sendCommand({ type: 'focus-companions', sceneId: BATTLE_SCENE_ID });
  expect(onEvent).toHaveBeenCalledWith({ type: 'companion-order', sceneId: BATTLE_SCENE_ID,
    mode: 'focus', targetId: 'roamer' });
  bridge.sendCommand({ type: 'set-companion-order', sceneId: BATTLE_SCENE_ID, mode: 'rally' });
  scene.update(0, 16);
  expect((scene as unknown as { companions: Array<{ targetId: string | null }> }).companions
    .map((companion) => companion.targetId)).toEqual([null, null]);
  expect(onEvent).toHaveBeenCalledWith({ type: 'companion-order', sceneId: BATTLE_SCENE_ID,
    mode: 'rally', targetId: null });
  view.events.emit('shutdown');
});

it('uses the selected starter in combat and excludes its own NPC team', () => {
  const scene = new BattleScene(new GameBridge(), createDefaultBindings());
  const field = createFieldSnapshot('sample-field', { x: 320, y: 180 }, 'down', new Map(), new Map());
  scene.init(createBattleContext('roamer-001', 'normal', field, 'gabumon',
    new Set(['friendship', 'love'])));
  scene.create();
  const state = scene as unknown as { companions: Array<{ roleId: string }>;
    enemyHealth: { current: number }; applyEnemyDamage: (attack: number) => void };
  expect(state.companions.map((companion) => companion.roleId)).toEqual(['love']);
  state.applyEnemyDamage(10);
  expect(state.enemyHealth.current).toBe(22);
  (scene as unknown as TestSceneView).events.emit('shutdown');
});

it('lets a nearby melee companion damage the enemy once per cooldown', () => {
  const scene = new BattleScene(new GameBridge(), createDefaultBindings());
  const field = createFieldSnapshot('sample-field', { x: 320, y: 180 }, 'down', new Map(), new Map());
  scene.init(createBattleContext('roamer-001', 'normal', field, 'agumon', new Set(['friendship'])));
  scene.create();
  const state = scene as unknown as { companions: Array<{ sprite: { x: number; y: number } }>;
    enemyHealth: { current: number } };
  state.companions[0].sprite.x = 430;
  state.companions[0].sprite.y = 180;
  scene.update(0, 16);
  expect(state.enemyHealth.current).toBe(25);
  scene.update(0, 16);
  expect(state.enemyHealth.current).toBe(25);
  (scene as unknown as TestSceneView).events.emit('shutdown');
});

it('applies story growth to companion attack in battle', () => {
  const bridge = new GameBridge();
  const scene = new BattleScene(bridge, createDefaultBindings());
  const field = createFieldSnapshot('sample-field', { x: 320, y: 180 }, 'down', new Map(), new Map());
  scene.init(createBattleContext('roamer-001', 'normal', field, 'agumon', new Set(['friendship'])));
  scene.create();
  bridge.sendCommand({ type: 'set-companion-growth', sceneId: BATTLE_SCENE_ID,
    flags: ['first-contact-complete'] });
  bridge.sendCommand({ type: 'set-companion-affinity', sceneId: BATTLE_SCENE_ID,
    affinity: { friendship: 20 } });
  const state = scene as unknown as { companions: Array<{ sprite: { x: number; y: number } }>;
    enemyHealth: { current: number } };
  state.companions[0].sprite.x = 430;
  state.companions[0].sprite.y = 180;
  scene.update(0, 16);
  expect(state.enemyHealth.current).toBe(22);
  (scene as unknown as TestSceneView).events.emit('shutdown');
});

it('fires a ranged companion projectile at its selected enemy', () => {
  const scene = new BattleScene(new GameBridge(), createDefaultBindings());
  const field = createFieldSnapshot('sample-field', { x: 320, y: 180 }, 'down', new Map(), new Map());
  scene.init(createBattleContext('roamer-001', 'normal', field, 'agumon', new Set(['love'])));
  scene.create();
  const state = scene as unknown as { companions: Array<{ sprite: { x: number; y: number } }>;
    companionProjectiles: Array<{ state: { x: number; y: number } }>;
    enemyHealth: { current: number } };
  state.companions[0].sprite.x = 350;
  state.companions[0].sprite.y = 180;
  scene.update(0, 16);
  expect(state.companionProjectiles).toHaveLength(1);
  state.companionProjectiles[0].state.x = 445;
  scene.update(0, 16);
  expect(state.enemyHealth.current).toBe(26);
  expect(state.companionProjectiles).toHaveLength(0);
  (scene as unknown as TestSceneView).events.emit('shutdown');
});

it('heals a wounded player once when a support companion is nearby', () => {
  const scene = new BattleScene(new GameBridge(), createDefaultBindings());
  const field = createFieldSnapshot('sample-field', { x: 320, y: 180 }, 'down', new Map(), new Map());
  scene.init(createBattleContext('roamer-001', 'normal', field, 'agumon', new Set(['purity'])));
  scene.create();
  const state = scene as unknown as { playerHealth: { current: number; max: number } };
  state.playerHealth = { current: 80, max: 100 };
  scene.update(0, 16);
  expect(state.playerHealth.current).toBe(88);
  scene.update(0, 16);
  expect(state.playerHealth.current).toBe(88);
  (scene as unknown as TestSceneView).events.emit('shutdown');
});

it('moves a companion away from a nearby enemy projectile', () => {
  const scene = new BattleScene(new GameBridge(), createDefaultBindings());
  const field = createFieldSnapshot('sample-field', { x: 320, y: 180 }, 'down', new Map(), new Map());
  scene.init(createBattleContext('roamer-001', 'normal', field, 'agumon', new Set(['purity'])));
  scene.create();
  const state = scene as unknown as { companions: Array<{ sprite: { x: number; y: number } }>;
    enemyProjectiles: Array<{ state: { x: number; y: number; direction: { x: number; y: number }; age: number };
      sprite: { x: number; y: number; destroy: ReturnType<typeof vi.fn> } }> };
  const follower = state.companions[0].sprite;
  const previousX = follower.x;
  state.enemyProjectiles.push({ state: { x: follower.x + 8, y: follower.y,
    direction: { x: 1, y: 0 }, age: 0 },
  sprite: { x: follower.x + 8, y: follower.y, destroy: vi.fn() } });
  scene.update(0, 16);
  expect(follower.x).toBeLessThan(previousX);
  (scene as unknown as TestSceneView).events.emit('shutdown');
});

it('loads the camp without the replaced NPC and guards its exit until the story flag', () => {
  const bridge = new GameBridge();
  const events = vi.fn();
  bridge.onEvent(events);
  const flags = new Set<string>();
  const scene = new PrototypeScene(bridge, createDefaultBindings(), () => 'normal',
    () => 'agumon', () => false, () => null, () => 'summer-camp', (flag) => flags.has(flag));
  const view = scene as unknown as TestSceneView & { images: Array<{ key: string }>;
    restartData: unknown };
  scene.init();
  scene.preload();
  expect(view.load.tilemapTiledJSON).toHaveBeenCalledWith('summer-camp', 'assets/maps/summer-camp.json');
  const originalMap = view.make.tilemap;
  view.make.tilemap = () => ({ ...originalMap(), widthInPixels: 768, heightInPixels: 512,
    getObjectLayer: (name?: string) => ({ objects: name === 'actors'
      ? ['courage', 'friendship', 'love', 'knowledge', 'purity', 'sincerity', 'hope'].map((roleId) => ({
        x: 300, y: 250, width: 20, height: 24, properties: [{ name: 'roleId', value: roleId }],
      })) : name === 'triggers' ? [{ type: 'exit', x: 384, y: 64, width: 32, height: 32,
        properties: [
          { name: 'toMap', value: 'sample-field' }, { name: 'spawnX', value: 320 },
          { name: 'spawnY', value: 180 }, { name: 'requiresFlag', value: 'camp-party-arrived' },
        ] }] : name === 'foreground' ? [{ x: 128, y: 128, width: 96, height: 64,
        properties: [{ name: 'spritePath', value: 'assets/sprites/camp-tent-temp.svg' }] }] : [] }),
  });
  scene.create();
  expect(view.actors.at(-1)).toMatchObject({ x: 400, y: 368 });
  expect(view.images[0]).toMatchObject({ key: 'summer-camp-background', x: 384, y: 256, depth: -1 });
  expect(view.images.some((image) => image.key === 'camp-tent-temp')).toBe(false);
  expect((scene as unknown as { npcs: Array<{ roleId: string }> }).npcs.map((npc) => npc.roleId))
    .toEqual(['friendship', 'love', 'knowledge', 'purity', 'sincerity', 'hope']);
  expect((scene as unknown as { partnerFollower: { sprite: { key: string } } }).partnerFollower.sprite.key)
    .toBe('field-walk-agumon');
  bridge.sendCommand({ type: 'sync-field-companions', sceneId: PROTOTYPE_SCENE_ID,
    joinedRoleIds: ['friendship', 'love', 'knowledge'] });
  expect((scene as unknown as { followers: unknown[] }).followers).toHaveLength(0);
  expect(view.images.filter((image) => image.key.startsWith('field-walk-')).map((image) => image.key))
    .toEqual(['field-walk-agumon']);
  const prompt = view.texts[0];
  expect(prompt.visible).toBe(false);
  flags.add('camp-snow-seen');
  bridge.sendCommand({ type: 'sync-prologue-visuals', sceneId: PROTOTYPE_SCENE_ID });
  expect(prompt).toMatchObject({ x: 400, y: 206, visible: true });
  expect(prompt.setText).toHaveBeenCalledWith('↓ 북쪽 오로라 · T 조사');
  flags.add('camp-light-seen');
  bridge.sendCommand({ type: 'sync-prologue-visuals', sceneId: PROTOTYPE_SCENE_ID });
  expect(prompt).toMatchObject({ x: 400, y: 96, visible: true });
  expect(prompt.setText).toHaveBeenLastCalledWith('↓ 빛의 틈 · T 이동');
  expect(events).toHaveBeenCalledWith({ type: 'map-entered', sceneId: PROTOTYPE_SCENE_ID,
    mapId: 'summer-camp' });
  const actor = view.actors.at(-1)!;
  actor.x = 400;
  actor.y = 80;
  scene.update(0, 16);
  expect(view.restartCount).toBe(0);
  flags.add('camp-party-arrived');
  scene.update(0, 16);
  expect(view.restartData).toEqual({ mapId: 'sample-field', spawnX: 320, spawnY: 180 });
  view.events.emit('shutdown');
});

it('reports companion HP when an undodged enemy projectile hits', () => {
  const bridge = new GameBridge();
  const onEvent = vi.fn();
  bridge.onEvent(onEvent);
  const scene = new BattleScene(bridge, createDefaultBindings());
  const field = createFieldSnapshot('sample-field', { x: 320, y: 180 }, 'down', new Map(), new Map());
  scene.init(createBattleContext('roamer-001', 'normal', field, 'agumon', new Set(['friendship'])));
  scene.create();
  const state = scene as unknown as { companions: Array<{ dodgeCooldownMs: number;
    health: { current: number }; sprite: { x: number; y: number } }>;
    enemyProjectiles: Array<{ state: { x: number; y: number; direction: { x: number; y: number }; age: number };
      sprite: { x: number; y: number; destroy: ReturnType<typeof vi.fn> } }> };
  const member = state.companions[0];
  member.dodgeCooldownMs = 900;
  state.enemyProjectiles.push({ state: { x: member.sprite.x, y: member.sprite.y,
    direction: { x: 1, y: 0 }, age: 0 },
  sprite: { x: member.sprite.x, y: member.sprite.y, destroy: vi.fn() } });
  scene.update(0, 16);
  expect(member.health.current).toBe(54);
  expect(onEvent).toHaveBeenCalledWith({ type: 'companion-health', sceneId: BATTLE_SCENE_ID,
    members: [{ roleId: 'friendship', current: 54, max: 60, level: 1, formId: 'gabumon', affinity: 0 }] });
  (scene as unknown as TestSceneView).events.emit('shutdown');
});

it('stops an incapacitated companion from targeting and attacking', () => {
  const scene = new BattleScene(new GameBridge(), createDefaultBindings());
  const field = createFieldSnapshot('sample-field', { x: 320, y: 180 }, 'down', new Map(), new Map());
  scene.init(createBattleContext('roamer-001', 'normal', field, 'agumon', new Set(['friendship'])));
  scene.create();
  const state = scene as unknown as { companions: Array<{ dodgeCooldownMs: number;
    targetId: string | null; health: { current: number; max: number };
    sprite: { x: number; y: number; setFillStyle: ReturnType<typeof vi.fn> } }>;
    enemyProjectiles: Array<{ state: { x: number; y: number; direction: { x: number; y: number }; age: number };
      sprite: { x: number; y: number; destroy: ReturnType<typeof vi.fn> } }> };
  const member = state.companions[0];
  member.health.current = 6;
  member.dodgeCooldownMs = 900;
  state.enemyProjectiles.push({ state: { x: member.sprite.x, y: member.sprite.y,
    direction: { x: 1, y: 0 }, age: 0 },
  sprite: { x: member.sprite.x, y: member.sprite.y, destroy: vi.fn() } });
  scene.update(0, 16);
  expect(member.health.current).toBe(0);
  expect(member.targetId).toBeNull();
  expect(member.sprite.setFillStyle).toHaveBeenCalledWith(0x626b73);
  const position = { x: member.sprite.x, y: member.sprite.y };
  scene.update(0, 50);
  expect(member.sprite).toMatchObject(position);
  (scene as unknown as TestSceneView).events.emit('shutdown');
});
