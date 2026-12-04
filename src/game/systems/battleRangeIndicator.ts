import type Phaser from 'phaser';
import type { Skill } from '../../domain/skillCatalog';
import type { AimDirection } from './battleAim';

type Point = { x: number; y: number };

// A cone uses the same 60-degree half angle as isMeleeHit; projectile lanes
// show the travel distance recorded in the skill catalog.
export function skillRangePolygon(skill: Skill, origin: Point, aim: AimDirection): Point[] {
  const angle = Math.atan2(aim.y, aim.x);
  if (skill.hitShape === 'cone') {
    return [origin, ...Array.from({ length: 17 }, (_, index) => {
      const theta = angle - Math.PI / 3 + index * Math.PI / 24;
      return { x: origin.x + Math.cos(theta) * skill.range,
        y: origin.y + Math.sin(theta) * skill.range };
    })];
  }
  const halfWidth = skill.effectId === 'mega-flame' ? 20 : 12;
  const side = { x: -aim.y * halfWidth, y: aim.x * halfWidth };
  const end = { x: origin.x + aim.x * skill.range, y: origin.y + aim.y * skill.range };
  return [
    { x: origin.x + side.x, y: origin.y + side.y },
    { x: end.x + side.x, y: end.y + side.y },
    { x: end.x - side.x, y: end.y - side.y },
    { x: origin.x - side.x, y: origin.y - side.y },
  ];
}

export class BattleRangeIndicator {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private skill: Skill | null = null;
  private remainingMs = 0;

  constructor(scene: Phaser.Scene) {
    this.graphics = scene.add.graphics().setDepth(1);
  }

  show(skill: Skill): void {
    this.skill = skill;
    this.remainingMs = Math.max(650, skill.castMs + 250);
  }

  update(origin: Point, aim: AimDirection, delta: number): void {
    this.graphics.clear();
    if (!this.skill) return;
    this.remainingMs -= Math.min(Math.max(delta, 0), 50);
    if (this.remainingMs <= 0) { this.skill = null; return; }
    const opacity = Math.min(1, this.remainingMs / 180);
    const color = this.skill.effectId === 'cool-flash' ? 0x87e5f5
      : this.skill.effectId === 'mega-flame' ? 0xff8262
        : this.skill.effectId === 'impact-flash' ? 0xdc7155 : 0xf1aa46;
    const points = skillRangePolygon(this.skill, origin, aim);
    this.graphics.fillStyle(color, 0.3 * opacity).fillPoints(points, true);
    this.graphics.lineStyle(2, color, 0.85 * opacity).strokePoints(points, true);
  }

  clear(): void {
    this.skill = null;
    this.remainingMs = 0;
    this.graphics.clear();
  }

  dispose(): void {
    this.clear();
    this.graphics.destroy();
  }
}
