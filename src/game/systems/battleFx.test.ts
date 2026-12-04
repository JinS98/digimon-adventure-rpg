import { expect, it, vi } from 'vitest';
import type Phaser from 'phaser';
import { BattleFx } from './battleFx';

it('advances alpha frames and destroys temporary effects on expiry and disposal', () => {
  const sprites: Array<{ frame: number; alpha: number; destroy: ReturnType<typeof vi.fn> }> = [];
  const texts: Array<{ y: number; destroy: ReturnType<typeof vi.fn> }> = [];
  const scene = { add: {
    sprite: (_x: number, _y: number, _key: string, frame: number) => {
      const sprite = { frame, alpha: 1, destroy: vi.fn(), setDepth: () => sprite,
        setScale: () => sprite, setRotation: () => sprite, setFlipX: () => sprite,
        setFrame: (next: number) => { sprite.frame = next; return sprite; },
        setAlpha: (next: number) => { sprite.alpha = next; return sprite; } };
      sprites.push(sprite);
      return sprite;
    },
    text: (_x: number, y: number) => {
      const text = { y, destroy: vi.fn(), setOrigin: () => text, setDepth: () => text,
        setAlpha: () => text };
      texts.push(text);
      return text;
    },
  } } as unknown as Phaser.Scene;
  const fx = new BattleFx(scene);
  fx.flash('warm-flash', 20, 30, 'impact', 100);
  fx.number('-8', 20, 10);
  fx.update(50);
  expect(sprites[0].frame).toBe(2);
  expect(sprites[0].alpha).toBeLessThan(1);
  expect(texts[0].y).toBeLessThan(10);
  fx.update(50);
  expect(sprites[0].destroy).toHaveBeenCalledOnce();
  fx.dispose();
  expect(texts[0].destroy).toHaveBeenCalledOnce();
  fx.flash('cool-flash', 20, 30, 'charge');
  fx.dispose();
  expect(sprites[1].destroy).toHaveBeenCalledOnce();
});
