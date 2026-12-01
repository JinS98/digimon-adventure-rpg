import Phaser from 'phaser';
import type { BindingMap } from '../../domain/keyBindings';
import { PROTOTYPE_SCENE_ID, type GameBridge, type GameCommand } from '../gameBridge';
import { createMovementInput, type MovementInput } from '../systems/movementInput';
import { movePlayer } from '../systems/playerMovement';

export class PrototypeScene extends Phaser.Scene {
  private actor: Phaser.GameObjects.Rectangle | null = null;
  private collisionLayer: Phaser.Tilemaps.TilemapLayer | null = null;
  private worldSize = { width: 960, height: 640 };
  private movementInput: MovementInput | null = null;
  private unsubscribeCommand: (() => void) | null = null;

  constructor(private readonly bridge: GameBridge, private bindings: BindingMap) {
    super(PROTOTYPE_SCENE_ID);
  }

  preload(): void {
    this.load.tilemapTiledJSON('sample-field', 'assets/maps/sample-field.json');
    this.load.svg('field-tiles', 'assets/tiles/field-tiles.svg', { width: 64, height: 32 });
  }

  create(): void {
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.clearSceneReferences, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.clearSceneReferences, this);

    const map = this.make.tilemap({ key: 'sample-field' });
    const tiles = map.addTilesetImage('field-tiles', 'field-tiles');
    if (!tiles || !map.createLayer('ground', tiles)) {
      throw new Error('Sample field map is missing the ground layer or tileset');
    }
    this.collisionLayer = map.createLayer('collision', tiles);
    if (!this.collisionLayer) throw new Error('Sample field map is missing the collision layer');
    this.worldSize = { width: map.widthInPixels, height: map.heightInPixels };
    this.actor = this.add.rectangle(320, 180, 24, 28, 0xe8b75a)
      .setStrokeStyle(2, 0x684c2d);
    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.startFollow(this.actor);
    this.movementInput = createMovementInput(this.input.keyboard, this.bindings);
    this.unsubscribeCommand?.();
    this.unsubscribeCommand = this.bridge.onCommand((command) => this.handleCommand(command));
    this.add.text(12, 12, 'SAMPLE FIELD / KEY CONFIG', {
      fontSize: '14px',
      color: '#ffffff',
    });
    this.bridge.emitEvent({ type: 'scene-ready', sceneId: PROTOTYPE_SCENE_ID });
  }

  update(_time: number, delta: number): void {
    const actor = this.actor;
    const input = this.movementInput;
    if (!actor || !input) return;

    movePlayer(actor, input, delta, (x, y) => this.canOccupy(x, y), this.worldSize);
  }

  private canOccupy(x: number, y: number): boolean {
    const layer = this.collisionLayer;
    if (!layer) return false;
    for (const offsetX of [-9, 9]) {
      for (const offsetY of [5, 12]) {
        if (layer.getTileAtWorldXY(x + offsetX, y + offsetY)?.index === 1) return false;
      }
    }
    return true;
  }

  private handleCommand(command: GameCommand): void {
    if (command.sceneId !== PROTOTYPE_SCENE_ID) return;
    if (command.type === 'set-bindings') {
      if (this.bindings === command.bindings) return;
      this.bindings = command.bindings;
      this.movementInput?.dispose();
      this.movementInput = createMovementInput(this.input.keyboard, this.bindings);
    } else if (command.type === 'restart-scene') {
      this.scene.restart();
    }
  }

  private clearSceneReferences(): void {
    this.unsubscribeCommand?.();
    this.unsubscribeCommand = null;
    this.movementInput?.dispose();
    this.cameras.main.stopFollow();
    this.actor = null;
    this.collisionLayer = null;
    this.movementInput = null;
    this.events.off(Phaser.Scenes.Events.SHUTDOWN, this.clearSceneReferences, this);
    this.events.off(Phaser.Scenes.Events.DESTROY, this.clearSceneReferences, this);
    this.bridge.emitEvent({ type: 'scene-stopped', sceneId: PROTOTYPE_SCENE_ID });
  }
}
