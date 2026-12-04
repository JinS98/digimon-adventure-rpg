import type { Skill } from '../../domain/skillCatalog';
import type { AimDirection } from './battleAim';

export type BattlePose = { x: number; y: number; scaleX: number; scaleY: number; rotation: number };
type Phase = 'windup' | 'release';

export class BattleCastMotion {
  private motion: { type: Skill['type']; effectId: string; phase: Phase;
    ageMs: number; durationMs: number } | null = null;
  private walkMs = 0;

  begin(skill: Skill): void {
    this.motion = { type: skill.type, effectId: skill.effectId,
      phase: 'windup', ageMs: 0, durationMs: Math.max(80, skill.castMs) };
  }

  release(): void {
    if (!this.motion) return;
    this.motion.phase = 'release';
    this.motion.ageMs = 0;
    this.motion.durationMs = this.motion.type === 'melee' ? 260 : 220;
  }

  update(delta: number, aim: AimDirection, moving: boolean): BattlePose {
    const elapsed = Math.min(Math.max(delta, 0), 50);
    const motion = this.motion;
    if (!motion) {
      this.walkMs = moving ? (this.walkMs + elapsed) % 320 : 0;
      const stride = moving ? Math.sin(this.walkMs * Math.PI * 2 / 320) : 0;
      return { x: 0, y: moving ? -Math.abs(stride) * 2 : 0,
        scaleX: 1 + Math.abs(stride) * 0.025, scaleY: 1 - Math.abs(stride) * 0.025,
        rotation: stride * 0.035 };
    }
    motion.ageMs += elapsed;
    const progress = Math.min(1, motion.ageMs / motion.durationMs);
    const sign = aim.x < 0 ? -1 : 1;
    if (motion.phase === 'windup') {
      const drawBack = Math.sin(progress * Math.PI / 2);
      const strength = motion.effectId === 'mega-flame' ? 1.5 : 1;
      return { x: -aim.x * 6 * drawBack * strength,
        y: -aim.y * 4 * drawBack + 3 * drawBack,
        scaleX: 1 - 0.1 * drawBack, scaleY: 1 + 0.1 * drawBack,
        rotation: -sign * 0.1 * drawBack };
    }
    if (progress >= 1) { this.motion = null; return { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0 }; }
    const thrust = 1 - progress;
    const reach = motion.type === 'melee' ? 15 : motion.effectId === 'mega-flame' ? 12 : 8;
    return { x: aim.x * reach * thrust,
      y: aim.y * reach * thrust - 3 * thrust,
      scaleX: 1 + 0.15 * thrust, scaleY: 1 - 0.1 * thrust,
      rotation: sign * (motion.type === 'melee' ? 0.18 : 0.1) * thrust };
  }

  clear(): void { this.motion = null; this.walkMs = 0; }
}
