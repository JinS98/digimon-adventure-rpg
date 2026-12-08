import type { BattleHudView } from '../game/gameBridge';
import type { CompanionHealthView } from './CompanionHealthHud';

const names: Record<string, string> = {
  agumon: '아구몬', greymon: '그레이몬', roamer: '가즈몬', guardian: '쿠와가몬',
  gabumon: '가부몬', piyomon: '피요몬', tentomon: '텐타몬', palmon: '팔몬',
  gomamon: '쉬라몬', patamon: '파닥몬', gatomon: '가트몬', garurumon: '가루몬',
};

const skillNames: Record<string, string> = {
  'ember-burst': '베이비 플레임', 'guard-break': '돌파', 'rapid-shot': '속사',
  'mega-flame': '메가 플레임',
};

function HealthMeter({ label, current, max, tone }: {
  label: string; current: number; max: number; tone: 'ally' | 'enemy' | 'boss';
}) {
  return <div className={`battle-meter battle-meter--${tone}`}>
    <div className="battle-meter__label"><strong>{label}</strong><span>{current} / {max}</span></div>
    <progress value={current} max={max} aria-label={`${label} 체력`} />
  </div>;
}

export function BattleHud({ view, companions }: {
  view: BattleHudView; companions: readonly CompanionHealthView[];
}) {
  const enemy = view.enemy;
  return <div className="battle-hud" aria-label="전투 상태">
    <section className="battle-hud__party" aria-label="아군 상태">
      <HealthMeter label={`${names[view.player.formId] ?? view.player.formId} · Lv${view.player.level}`}
        current={view.player.current} max={view.player.max} tone="ally" />
      {companions.map((member) => <div className="battle-hud__companion" key={member.roleId}>
        <HealthMeter label={`${names[member.formId] ?? member.formId} · Lv${member.level}`}
          current={member.current} max={member.max} tone="ally" />
        {member.current === 0 && <span className="battle-hud__down">전투불능</span>}
      </div>)}
    </section>
    <section className="battle-hud__enemy" aria-label="적 상태">
      <div className="battle-hud__enemy-heading">{enemy.bossPhase && <span>보스 · {enemy.bossPhase}페이즈</span>}</div>
      <HealthMeter label={names[enemy.id] ?? enemy.id} current={enemy.current} max={enemy.max}
        tone={enemy.bossPhase ? 'boss' : 'enemy'} />
    </section>
    <section className="battle-hud__skills" aria-label="스킬 상태">
      {view.skills.map((skill) => {
        const remaining = skill.cooldownMs > 0 ? `${(skill.cooldownMs / 1000).toFixed(1)}초`
          : '사용 가능';
        const casting = skill.castingMs > 0;
        const cooldownProgress = skill.cooldownDurationMs > 0
          ? Math.min(1, Math.max(0, skill.cooldownMs / skill.cooldownDurationMs)) : 0;
        return <div className={`battle-skill${casting ? ' battle-skill--casting' : ''}`}
          key={skill.slot} aria-label={`${skill.slot}번 ${skillNames[skill.id] ?? skill.id} ${casting ? '시전 중' : remaining}`}>
          <span className="battle-skill__key">{skill.slot === 1 ? 'Q' : skill.slot === 2 ? 'E' : 'R'}</span>
          <img src={`/assets/icons/${skill.id}.svg`} width="32" height="32" alt="" />
          <span className="battle-skill__name">{skillNames[skill.id] ?? skill.id}</span>
          <span className="battle-skill__state">{casting ? '시전 중' : remaining}</span>
          {skill.cooldownMs > 0 && <span className="battle-skill__overlay" aria-hidden="true"
            style={{ transform: `scaleY(${cooldownProgress})` }} />}
        </div>;
      })}
    </section>
  </div>;
}
