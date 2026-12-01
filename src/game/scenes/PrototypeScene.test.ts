import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => {
  type Listener = { callback: () => void; context: unknown };

  class SceneEvents {
    private listeners = new Map<string, Listener[]>();

    once(event: string, callback: () => void, context: unknown) {
      this.listeners.set(event, [...(this.listeners.get(event) ?? []), { callback, context }]);
    }

    off(event: string, callback: () => void, context: unknown) {
      this.listeners.set(event, (this.listeners.get(event) ?? []).filter(
        (listener) => listener.callback !== callback || listener.context !== context,
      ));
    }

    emit(event: string) {
      const listeners = this.listeners.get(event) ?? [];
      this.listeners.delete(event);
      for (const listener of listeners) listener.callback.call(listener.context);
    }

    listenerCount(event: string) {
      return this.listeners.get(event)?.length ?? 0;
    }
  }

  class Scene {
    events = new SceneEvents();
    actors: Array<{ x: number; y: number }> = [];
    addedKeys: Array<{ code: number; isDown: boolean }> = [];
    restartCount = 0;
    scene = { restart: () => { this.restartCount += 1; } };
    input: { keyboard: { addKey: (code: number) => { isDown: boolean } } | null } = {
      keyboard: {
        addKey: (code: number) => {
          const key = { code, isDown: false };
          this.addedKeys.push(key);
          return key;
        },
      },
    };
    add = {
      graphics: () => ({ fillStyle: () => {}, fillRect: () => {} }),
      rectangle: (x: number, y: number) => {
        const actor = { x, y, setStrokeStyle: () => actor };
        this.actors.push(actor);
        return actor;
      },
      text: () => {},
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
      Scenes: { Events: { SHUTDOWN: 'shutdown', DESTROY: 'destroy' } },
      Input: { Keyboard: { KeyCodes: { W: 87, A: 65, S: 83, D: 68, UP: 38, DOWN: 40, LEFT: 37, RIGHT: 39 } } },
      Math: { Vector2, Clamp: (value: number, min: number, max: number) => Math.min(Math.max(value, min), max) },
    },
  };
});

import { PrototypeScene } from './PrototypeScene';
import { GameBridge, PROTOTYPE_SCENE_ID } from '../gameBridge';

type TestSceneView = {
  actors: Array<{ x: number; y: number }>;
  addedKeys: Array<{ code: number; isDown: boolean }>;
  restartCount: number;
  events: { emit: (event: string) => void; listenerCount: (event: string) => number };
  input: { keyboard: unknown };
};

describe('PrototypeScene lifecycle', () => {
  it('releases scene references on shutdown and binds new ones after restart', () => {
    const bridge = new GameBridge();
    const onEvent = vi.fn();
    bridge.onEvent(onEvent);
    const scene = new PrototypeScene(bridge);
    const view = scene as unknown as TestSceneView;
    scene.create();
    expect(onEvent).toHaveBeenLastCalledWith({ type: 'scene-ready', sceneId: PROTOTYPE_SCENE_ID });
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
    expect(view.events.listenerCount('destroy')).toBe(0);
    expect(onEvent).toHaveBeenLastCalledWith({ type: 'scene-stopped', sceneId: PROTOTYPE_SCENE_ID });
    bridge.sendCommand({ type: 'restart-scene', sceneId: PROTOTYPE_SCENE_ID });
    expect(view.restartCount).toBe(1);
    const stoppedX = firstActor.x;
    scene.update(0, 16);
    expect(firstActor.x).toBe(stoppedX);

    scene.create();
    expect(onEvent).toHaveBeenLastCalledWith({ type: 'scene-ready', sceneId: PROTOTYPE_SCENE_ID });
    expect(view.actors).toHaveLength(2);
    view.addedKeys.filter((key) => key.code === 68).at(-1)!.isDown = true;
    scene.update(0, 16);
    expect(view.actors[1].x).toBeGreaterThan(320);
    expect(firstActor.x).toBe(stoppedX);
  });

  it('handles a missing keyboard and direct destroy without stale updates', () => {
    const scene = new PrototypeScene(new GameBridge());
    const view = scene as unknown as TestSceneView;
    view.input.keyboard = null;
    scene.create();
    expect(() => scene.update(0, 16)).not.toThrow();
    view.events.emit('destroy');
    expect(view.events.listenerCount('shutdown')).toBe(0);
    expect(() => scene.update(0, 16)).not.toThrow();
  });
});
