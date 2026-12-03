import { resolveSummerCampRoute } from '../data/summerCamp';
import { nextPrologueBeat } from '../domain/summerCampFlow';
import type { ProgressData } from '../domain/progressData';

export function PrologueTracker({ progress }: { progress: ProgressData }) {
  const route = resolveSummerCampRoute(progress.player.partnerId);
  const beat = nextPrologueBeat(progress.player.partnerId, new Set(progress.flags));
  return <section aria-label="프롤로그 목표">
    <h2>{route.playerAtCamp ? '여름 캠프' : '집에서 본 빛'}</h2>
    <p>{beat ? beat.objective : '다음 사건으로 이동할 준비가 되었다.'}</p>
  </section>;
}
