import Phaser from 'phaser';
import type { BindingMap } from '../domain/keyBindings';
import type { GameBridge } from './gameBridge';
import { PrototypeScene } from './scenes/PrototypeScene';

export function createGame(parent: HTMLElement, bridge: GameBridge, bindings: BindingMap): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: 640,
    height: 360,
    pixelArt: true,
    roundPixels: true,
    backgroundColor: '#263b32',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 } } },
    scene: [new PrototypeScene(bridge, bindings)],
  });
}
