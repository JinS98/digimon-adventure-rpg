export function BossCrisisChoice({ eligible, onProtect, onContinue }: {
  eligible: boolean; onProtect: () => void; onContinue: () => void;
}) {
  return <section className="boss-crisis" role="dialog" aria-modal="true" aria-labelledby="boss-crisis-title">
    <p className="boss-crisis__eyebrow">숲의 절벽 · 쿠와가몬</p>
    <h2 id="boss-crisis-title">동료가 가위 팔 앞에 멈춰 섰다</h2>
    <p>아구몬이 다시 일어서려 한다. 지금 당신의 선택이 필요하다.</p>
    {!eligible && <p>진화 조건: 아구몬 · Lv2 · 에너지 40 이상 · 숲 탐험과 일반전 완료.</p>}
    <div className="boss-crisis__actions">
      <button type="button" autoFocus={eligible} disabled={!eligible} onClick={onProtect}>동료를 지킨다 · 그레이몬 진화</button>
      <button type="button" autoFocus={!eligible} onClick={onContinue}>계속 싸운다</button>
    </div>
  </section>;
}
