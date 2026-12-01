import Phaser from 'phaser';
import { PROTOTYPE_SCENE_ID, type GameBridge, type GameCommand } from '../gameBridge';

type MovementKeys = Record<
  'W' | 'A' | 'S' | 'D' | 'UP' | 'DOWN' | 'LEFT' | 'RIGHT',
  Phaser.Input.Keyboard.Key
>;

export class PrototypeScene extends Phaser.Scene {
  private actor: Phaser.GameObjects.Rectangle | null = null;
  private keys: MovementKeys | null = null;
  private unsubscribeCommand: (() => void) | null = null;

  constructor(private readonly bridge: GameBridge) {
    super(PROTOTYPE_SCENE_ID);
  }

  create(): void {
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.clearSceneReferences, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.clearSceneReferences, this);

    this.drawPlaceholderMap();
    this.actor = this.add.rectangle(320, 180, 24, 28, 0xe8b75a)
      .setStrokeStyle(2, 0x684c2d);
    this.keys = this.createMovementKeys();
    this.unsubscribeCommand?.();
    this.unsubscribeCommand = this.bridge.onCommand((command) => this.handleCommand(command));
    this.add.text(12, 12, 'PLACEHOLDER / WASD', {
      fontSize: '14px',
      color: '#ffffff',
    });
    this.bridge.emitEvent({ type: 'scene-ready', sceneId: PROTOTYPE_SCENE_ID });
  }

  update(_time: number, delta: number): void {
    const actor = this.actor;
    const keys = this.keys;
    if (!actor || !keys) return;

    const x = Number(keys.D.isDown || keys.RIGHT.isDown)
      - Number(keys.A.isDown || keys.LEFT.isDown);
    const y = Number(keys.S.isDown || keys.DOWN.isDown)
      - Number(keys.W.isDown || keys.UP.isDown);
    const movement = new Phaser.Math.Vector2(x, y)
      .normalize()
      .scale(130 * Math.min(delta, 50) / 1000);

    actor.x = Phaser.Math.Clamp(actor.x + movement.x, 12, 628);
    actor.y = Phaser.Math.Clamp(actor.y + movement.y, 14, 346);
  }

  private drawPlaceholderMap(): void {
    const graphics = this.add.graphics();
    for (let y = 0; y < 360; y += 32) {
      for (let x = 0; x < 640; x += 32) {
        graphics.fillStyle((x / 32 + y / 32) % 2 === 0 ? 0x486c49 : 0x507650);
        graphics.fillRect(x, y, 32, 32);
      }
    }
  }

  private createMovementKeys(): MovementKeys | null {
    const keyboard = this.input.keyboard;
    if (!keyboard) return null;

    const codes = Phaser.Input.Keyboard.KeyCodes;
    return {
      W: keyboard.addKey(codes.W),
      A: keyboard.addKey(codes.A),
      S: keyboard.addKey(codes.S),
      D: keyboard.addKey(codes.D),
      UP: keyboard.addKey(codes.UP),
      DOWN: keyboard.addKey(codes.DOWN),
      LEFT: keyboard.addKey(codes.LEFT),
      RIGHT: keyboard.addKey(codes.RIGHT),
    };
  }

  private handleCommand(command: GameCommand): void {
    if (command.type === 'restart-scene' && command.sceneId === PROTOTYPE_SCENE_ID) {
      this.scene.restart();
    }
  }

  private clearSceneReferences(): void {
    this.unsubscribeCommand?.();
    this.unsubscribeCommand = null;
    this.actor = null;
    this.keys = null;
    this.events.off(Phaser.Scenes.Events.SHUTDOWN, this.clearSceneReferences, this);
    this.events.off(Phaser.Scenes.Events.DESTROY, this.clearSceneReferences, this);
    this.bridge.emitEvent({ type: 'scene-stopped', sceneId: PROTOTYPE_SCENE_ID });
  }
}
