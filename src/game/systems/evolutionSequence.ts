import type Phaser from 'phaser';
import { partnerSpriteFrame, partnerSpriteSheets, type PartnerSpriteDirection } from '../../data/partnerSprites';
import type { FormId } from '../../data/forms';

export const EVOLUTION_DURATION_MS = 1100;

export class EvolutionSequence {
  readonly targetForm: FormId;
  private elapsedMs = 0;
  private swapped = false;
  private finished = false;
  private readonly effect: Phaser.GameObjects.Sprite;

  constructor(scene: Phaser.Scene, private readonly actor: Phaser.GameObjects.Sprite,
    targetForm: FormId, x: number, y: number, private readonly direction: PartnerSpriteDirection,
    private readonly sourceScale = 1, private readonly targetScale = 1) {
    this.targetForm = targetForm;
    // The authored four-cell image has a wider transparent margin on the right.
    this.effect = scene.add.sprite(x + 24, y - 22, 'fx-evolution-courage', 0)
      .setDepth(7).setScale(1.08);
  }

  update(delta: number): boolean {
    if (this.finished) return true;
    const elapsed = Number.isFinite(delta) ? Math.min(Math.max(delta, 0), 50) : 0;
    this.elapsedMs = Math.min(EVOLUTION_DURATION_MS, this.elapsedMs + elapsed);
    const time = this.elapsedMs;
    const frame = time < 200 ? 0 : time < 500 ? 1 : time < 820 ? 2 : 3;
    this.effect.setFrame(frame).setScale(frame === 2 ? 1.28 : 1.08)
      .setAlpha(frame === 3 ? Math.max(0, (EVOLUTION_DURATION_MS - time) / 280) : 1);
    if (time < 500) {
      const ratio = Math.max(0, (time - 200) / 300);
      this.actor.setScale(this.sourceScale * (1 + 0.18 * ratio)).setAlpha(1 - 0.78 * ratio);
    } else {
      if (!this.swapped) {
        const sheet = partnerSpriteSheets[this.targetForm];
        this.actor.setTexture(sheet.key, partnerSpriteFrame(this.direction))
          .setOrigin(sheet.footPivot.x / sheet.frameWidth,
            sheet.footPivot.y / sheet.frameHeight);
        this.swapped = true;
      }
      const ratio = Math.min(1, (time - 500) / 320);
      this.actor.setScale(this.targetScale * (0.68 + 0.32 * ratio)).setAlpha(0.25 + 0.75 * ratio);
    }
    if (time < EVOLUTION_DURATION_MS) return false;
    this.actor.setScale(this.targetScale).setAlpha(1);
    this.effect.destroy();
    this.finished = true;
    return true;
  }

  dispose(): void {
    if (this.finished) return;
    this.actor.setScale(this.sourceScale).setAlpha(1);
    this.effect.destroy();
    this.finished = true;
  }
}
