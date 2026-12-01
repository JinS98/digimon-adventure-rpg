import Phaser from 'phaser';
import { parseBattleContext, type BattleContext } from '../../domain/battleContext';
import { BATTLE_SCENE_ID, type GameBridge } from '../gameBridge';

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
    this.add.rectangle(320, 180, 640, 360, 0x26373c);
    this.add.rectangle(180, 180, 24, 28, 0xe8b75a);
    this.add.rectangle(460, 180, 24, 28, 0xc17864);
    this.add.text(16, 16, `BATTLE / ${this.context.encounterId}`, { fontSize: '14px', color: '#ffffff' });
    this.bridge.emitEvent({ type: 'battle-ready', sceneId: BATTLE_SCENE_ID, encounterId: this.context.encounterId });
  }
}
