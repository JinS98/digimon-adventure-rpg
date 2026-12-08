import { resolveSummerCampRoute } from '../data/summerCamp';
import { nextPrologueBeat } from '../domain/summerCampFlow';
import type { ProgressData } from '../domain/progressData';
import type { BindingMap } from '../domain/keyBindings';

const keyLabel = (key: string) => ({ UP: '↑', DOWN: '↓', LEFT: '←', RIGHT: '→', SPACE: 'Space', ESC: 'Esc' }[key] ?? key);

function actionKeys(bindings: BindingMap, action: keyof BindingMap): string {
  return bindings[action].filter((binding) => binding.device === 'keyboard')
    .map((binding) => keyLabel(binding.key)).join('/');
}

export function PrologueTracker({ progress, bindings }: { progress: ProgressData; bindings: BindingMap }) {
  const route = resolveSummerCampRoute(progress.player.partnerId);
  const beat = nextPrologueBeat(progress.player.partnerId, new Set(progress.flags));
  const interactKey = actionKeys(bindings, 'interact');
  const instruction = beat?.id === 'sky-light'
    ? <>화면 위쪽의 <strong>오로라</strong>로 이동한 뒤 가까이에서 <kbd>{interactKey}</kbd> 키를 누르세요.</>
    : beat?.id === 'crossing'
      ? <>화면 위쪽 <strong>빛의 틈</strong>으로 이동한 뒤 <kbd>{interactKey}</kbd> 키를 눌러 넘어가세요.</>
      : beat?.id === 'unexpected-snow'
        ? <>아래 대화창에서 <strong>다음</strong>을 누르세요.</>
        : beat?.id === 'first-arrival'
          ? <>대화창에서 <strong>다음</strong>을 눌러 파트너와 일행을 확인하세요.</>
          : beat?.id === 'home-light'
            ? <>대화창에서 <strong>다음</strong>을 눌러 빛을 확인하세요.</>
            : <>다음 목표가 없습니다.</>;
  return <section aria-label="프롤로그 목표">
    <h2>{beat?.id === 'first-arrival' ? '디지털 월드 도착'
      : route.playerAtCamp ? '여름 캠프' : '집에서 본 빛'}</h2>
    <div className="prologue-tracker__action"><span>다음 행동</span><p>{instruction}</p></div>
    <p className="prologue-tracker__controls">조작: 위 {actionKeys(bindings, 'moveUp')} · 왼쪽 {actionKeys(bindings, 'moveLeft')} · 아래 {actionKeys(bindings, 'moveDown')} · 오른쪽 {actionKeys(bindings, 'moveRight')} · 조사/대화 {actionKeys(bindings, 'interact')}</p>
  </section>;
}
