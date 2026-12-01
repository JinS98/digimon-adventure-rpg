import { describe, expect, it, vi } from 'vitest';
import { GameBridge, PROTOTYPE_SCENE_ID } from './gameBridge';

describe('GameBridge', () => {
  it('delivers typed lifecycle events and commands until listeners unsubscribe', () => {
    const bridge = new GameBridge();
    const onEvent = vi.fn();
    const onCommand = vi.fn();
    const stopEvents = bridge.onEvent(onEvent);
    const stopCommands = bridge.onCommand(onCommand);
    const event = { type: 'scene-ready', sceneId: PROTOTYPE_SCENE_ID } as const;
    const command = { type: 'restart-scene', sceneId: PROTOTYPE_SCENE_ID } as const;

    bridge.emitEvent(event);
    bridge.sendCommand(command);
    expect(onEvent).toHaveBeenCalledExactlyOnceWith(event);
    expect(onCommand).toHaveBeenCalledExactlyOnceWith(command);

    stopEvents();
    stopCommands();
    bridge.emitEvent(event);
    bridge.sendCommand(command);
    expect(onEvent).toHaveBeenCalledTimes(1);
    expect(onCommand).toHaveBeenCalledTimes(1);
  });

  it('drops messages and subscriptions after disposal', () => {
    const bridge = new GameBridge();
    const onEvent = vi.fn();
    const onCommand = vi.fn();
    bridge.onEvent(onEvent);
    bridge.onCommand(onCommand);
    bridge.dispose();
    bridge.onEvent(onEvent);
    bridge.onCommand(onCommand);

    bridge.emitEvent({ type: 'scene-stopped', sceneId: PROTOTYPE_SCENE_ID });
    bridge.sendCommand({ type: 'restart-scene', sceneId: PROTOTYPE_SCENE_ID });
    expect(onEvent).not.toHaveBeenCalled();
    expect(onCommand).not.toHaveBeenCalled();
  });
});
