import type Phaser from 'phaser';
import { battleEffects, type BattleEffectId } from '../../data/battleEffects';

type Flash = { sprite: Phaser.GameObjects.Sprite; age: number; duration: number;
  firstFrame: number; secondFrame: number };
type NumberFx = { text: Phaser.GameObjects.Text; age: number; startY: number };

// Phaser owns the visual objects; the scene keeps combat rules and HP as the only authority.
export class BattleFx {
  private readonly flashes: Flash[] = [];
  private readonly numbers: NumberFx[] = [];

  constructor(private readonly scene: Phaser.Scene) {}

  projectile(id: BattleEffectId, x: number, y: number, angle: number): Phaser.GameObjects.Sprite {
    const effect = battleEffects[id];
    return this.scene.add.sprite(x, y, effect.key, 1).setDepth(5)
      .setScale(effect.projectileScale).setRotation(angle)
      .setFlipX(id === 'mega-flame');
  }

  flash(id: BattleEffectId, x: number, y: number,
    phase: 'charge' | 'slash' | 'impact', duration = 220): void {
    const effect = battleEffects[id];
    const firstFrame = phase === 'charge' ? 0 : phase === 'slash' ? 1 : 2;
    const secondFrame = phase === 'charge' ? 0 : phase === 'slash' ? 2 : 3;
    const sprite = this.scene.add.sprite(x, y, effect.key, firstFrame).setDepth(6)
      .setScale(phase === 'charge' ? effect.projectileScale : effect.impactScale);
    this.flashes.push({ sprite, age: 0, duration: Math.max(1, duration), firstFrame, secondFrame });
  }

  number(label: string, x: number, y: number, tone: 'damage' | 'heal' | 'dodge' = 'damage'): void {
    const color = tone === 'heal' ? '#99f6a5' : tone === 'dodge' ? '#a7eaff' : '#fff1ae';
    const text = this.scene.add.text(x, y, label, {
      fontFamily: 'monospace', fontSize: '15px', fontStyle: 'bold', color,
      stroke: '#1d2322', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(8);
    this.numbers.push({ text, age: 0, startY: y });
  }

  update(delta: number): void {
    const elapsed = Number.isFinite(delta) ? Math.min(Math.max(delta, 0), 50) : 0;
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const flash = this.flashes[i];
      flash.age += elapsed;
      if (flash.age >= flash.duration) {
        flash.sprite.destroy();
        this.flashes.splice(i, 1);
      } else {
        flash.sprite.setFrame(flash.age < flash.duration * 0.52 ? flash.firstFrame : flash.secondFrame);
        flash.sprite.setAlpha(Math.max(0, 1 - flash.age / flash.duration));
      }
    }
    for (let i = this.numbers.length - 1; i >= 0; i--) {
      const number = this.numbers[i];
      number.age += elapsed;
      if (number.age >= 650) {
        number.text.destroy();
        this.numbers.splice(i, 1);
      } else {
        number.text.y = number.startY - number.age * 0.045;
        number.text.setAlpha(Math.max(0, 1 - number.age / 650));
      }
    }
  }

  dispose(): void {
    for (const flash of this.flashes) flash.sprite.destroy();
    for (const number of this.numbers) number.text.destroy();
    this.flashes.length = 0;
    this.numbers.length = 0;
  }
}
