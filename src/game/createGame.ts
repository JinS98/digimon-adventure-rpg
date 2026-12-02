import Phaser from 'phaser';
import type { BindingMap } from '../domain/keyBindings';
import type { Difficulty } from '../domain/difficulty';
import type { PartnerId } from '../domain/characterResolver';
import type { ItemId } from '../data/items';
import type { CheckpointId } from '../data/checkpoints';
import type { GameBridge } from './gameBridge';
import { PrototypeScene } from './scenes/PrototypeScene';
import { BattleScene } from './scenes/BattleScene';
import { calculatePixelZoom, LOGICAL_HEIGHT, LOGICAL_WIDTH } from './systems/pixelScale';

export function createGame(parent: HTMLElement, bridge: GameBridge, bindings: BindingMap,
  getDifficulty: () => Difficulty, getPartnerId: () => PartnerId = () => 'agumon',
  hasItem: (itemId: ItemId) => boolean = () => false,
  getCheckpointId: () => CheckpointId | null = () => null): Phaser.Game {
  const bounds = parent.getBoundingClientRect();
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: LOGICAL_WIDTH,
    height: LOGICAL_HEIGHT,
    pixelArt: true,
    roundPixels: true,
    backgroundColor: '#263b32',
    scale: {
      mode: Phaser.Scale.NONE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      zoom: calculatePixelZoom(bounds.width, bounds.height),
    },
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 } } },
    scene: [new PrototypeScene(bridge, bindings, getDifficulty, getPartnerId, hasItem, getCheckpointId),
      new BattleScene(bridge, bindings)],
  });
}
