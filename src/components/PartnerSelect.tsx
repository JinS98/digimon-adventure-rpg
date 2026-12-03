import { starterPartners } from '../data/starterPartners';
import type { PartnerId } from '../domain/characterResolver';

export function PartnerSelect({ value, onChange }: {
  value: PartnerId; onChange: (partnerId: PartnerId) => void;
}) {
  return <fieldset className="partner-select">
    <legend>파트너 선택</legend>
    <p>선택한 파트너의 이야기 역할을 플레이어가 맡습니다.</p>
    <div className="partner-grid">
      {starterPartners.map((choice) => <label className="partner-card" key={choice.partnerId}>
        <input type="radio" name="partner" value={choice.partnerId}
          checked={value === choice.partnerId} onChange={() => onChange(choice.partnerId)} />
        <span className="partner-portrait" aria-hidden="true">초상화 준비 중</span>
        <span className="partner-copy"><strong>{choice.partner}</strong>
          <small>{choice.crest}의 역할 · {choice.character} 대체</small></span>
      </label>)}
    </div>
    <small>정식 캐릭터 초상화는 제작 전입니다.</small>
  </fieldset>;
}
