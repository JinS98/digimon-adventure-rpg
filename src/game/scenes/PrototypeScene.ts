import Phaser from 'phaser';
import type { BindingMap } from '../../domain/keyBindings';
import { PROTOTYPE_SCENE_ID, type GameBridge, type GameCommand } from '../gameBridge';
import { createMovementInput, type MovementInput } from '../systems/movementInput';
import { movePlayer } from '../systems/playerMovement';

export class PrototypeScene extends Phaser.Scene {
  private actor: Phaser.GameObjects.Sprite | null = null;
  private collisionLayer: Phaser.Tilemaps.TilemapLayer | null = null;
  private worldSize = { width: 960, height: 640 };
  private facing: 'down' | 'up' | 'left' | 'right' = 'down';
  private movementInput: MovementInput | null = null;
  private unsubscribeCommand: (() => void) | null = null;

  constructor(private readonly bridge: GameBridge, private bindings: BindingMap) {
    super(PROTOTYPE_SCENE_ID);
  }

  preload(): void {
    this.load.tilemapTiledJSON('sample-field', 'assets/maps/sample-field.json');
    this.load.svg('field-tiles', 'assets/tiles/field-tiles.svg', { width: 64, height: 32 });
    this.load.spritesheet('explorer-temp', 'assets/sprites/explorer-temp.png', { frameWidth: 24, frameHeight: 28 });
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
    const foreground = map.getObjectLayer('foreground');
    if (!foreground) throw new Error('Sample field map is missing the foreground layer');
    for (const object of foreground.objects) {
      const width = object.width ?? 0;
      const height = object.height ?? 0;
      if (width <= 0 || height <= 0) continue;
      this.add.rectangle(object.x! + width / 2, object.y! + height / 2, width, height, 0x77877a)
        .setDepth(object.y! + height);
    }
    this.worldSize = { width: map.widthInPixels, height: map.heightInPixels };
    const directions = ['down', 'up', 'left', 'right'] as const;
    directions.forEach((direction, index) => {
      const key = `explorer-walk-${direction}`;
      if (!this.anims.exists(key)) {
        this.anims.create({ key, frames: this.anims.generateFrameNumbers('explorer-temp', { start: index * 2, end: index * 2 + 1 }), frameRate: 6, repeat: -1 });
      }
    });
    this.facing = 'down';
    this.actor = this.add.sprite(320, 180, 'explorer-temp', 0);
    this.actor.setDepth(this.actor.y + 14);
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

    const movement = movePlayer(actor, input, delta, (x, y) => this.canOccupy(x, y), this.worldSize);
    actor.setDepth(actor.y + 14);
    if (movement.x || movement.y) {
      this.facing = Math.abs(movement.x) > Math.abs(movement.y)
        ? movement.x > 0 ? 'right' : 'left'
        : movement.y > 0 ? 'down' : 'up';
      actor.anims.play(`explorer-walk-${this.facing}`, true);
    } else {
      actor.anims.stop();
      actor.setFrame(['down', 'up', 'left', 'right'].indexOf(this.facing) * 2);
    }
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
    this.actor = null;
    this.collisionLayer = null;
    this.movementInput = null;
    this.events.off(Phaser.Scenes.Events.SHUTDOWN, this.clearSceneReferences, this);
    this.events.off(Phaser.Scenes.Events.DESTROY, this.clearSceneReferences, this);
    this.bridge.emitEvent({ type: 'scene-stopped', sceneId: PROTOTYPE_SCENE_ID });
  }
}
