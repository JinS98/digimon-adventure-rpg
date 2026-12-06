import type { ProgressData } from '../domain/progressData';
import { experienceProgress } from '../domain/experience';
import { starterPartners } from '../data/starterPartners';

export function GrowthHud({ progress }: { progress: ProgressData }) {
  const xp = experienceProgress(progress.experience);
  const formName = progress.player.currentForm === 'greymon' ? '그레이몬'
    : starterPartners.find((choice) => choice.partnerId === progress.player.partnerId)?.partner ?? '파트너';
  return (
    <section className="growth-hud" aria-label="성장 상태">
      <strong>Lv{xp.level} · {formName}</strong>
      <span>XP {progress.experience}{xp.nextLevel && ` · Lv${xp.nextLevel}까지 ${xp.remaining}`}</span>
      <progress max={100} value={xp.percent} aria-label="다음 레벨 진행도" />
      <span>진화 에너지 {progress.energy}/100</span>
      <progress max={100} value={progress.energy} aria-label="진화 에너지" />
    </section>
  );
}
