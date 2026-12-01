import Phaser from 'phaser';
import { parseBattleContext, type BattleContext } from '../../domain/battleContext';
import { BATTLE_SCENE_ID, type GameBridge } from '../gameBridge';
import { sampleArena } from '../../domain/arena';

export class BattleScene extends Phaser.Scene {
  private context: BattleContext | null = null;

  constructor(private readonly bridge: GameBridge) {
    super(BATTLE_SCENE_ID);
  }

  init(data: unknown): void {
    this.context = parseBattleContext(data);
    if (!this.context) throw new Error('Battle scene requires a valid BattleContext');
  }

  create(): void {
    if (!this.context) throw new Error('Battle scene is missing its context');
    this.add.rectangle(sampleArena.width / 2, sampleArena.height / 2,
      sampleArena.width, sampleArena.height, 0x26373c);
    for (const obstacle of sampleArena.obstacles) {
      this.add.rectangle(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2,
        obstacle.width, obstacle.height, 0x697b78);
    }
    this.add.rectangle(180, 180, 24, 28, 0xe8b75a);
    this.add.rectangle(460, 180, 24, 28, 0xc17864);
    this.add.text(16, 16, `BATTLE / ${this.context.encounterId}`, { fontSize: '14px', color: '#ffffff' });
    this.bridge.emitEvent({ type: 'battle-ready', sceneId: BATTLE_SCENE_ID, encounterId: this.context.encounterId });
  }
}
