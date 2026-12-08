import { useState } from 'react';
import { inputActions, keyboardKeys, type InputAction } from '../domain/inputActions';
import { useSettings } from '../state/settings';

const actionLabels: Partial<Record<InputAction, string>> = {
  moveUp: '위로 이동', moveDown: '아래로 이동', moveLeft: '왼쪽 이동', moveRight: '오른쪽 이동',
  run: '달리기', interact: '상호작용', skillOne: '스킬 1', skillTwo: '스킬 2',
  basicAttack: '기본 근접 공격', secondaryAttack: '보조 투사체 공격',
  skillThree: '스킬 3', evolve: '진화', devolve: '퇴화', dodge: '회피',
  inventory: '인벤토리', map: '지도', pause: '일시정지',
};

export function KeyBindings() {
  const bindings = useSettings((state) => state.bindings);
  const setKeyboardBinding = useSettings((state) => state.setKeyboardBinding);
  const resetKeyboardBindings = useSettings((state) => state.resetKeyboardBindings);
  const [error, setError] = useState<string | null>(null);

  return (
    <section aria-labelledby="key-bindings-heading">
      <h2 id="key-bindings-heading">키 설정</h2>
      <p>같은 장면에서 사용하는 다른 액션과 키가 겹치면 변경되지 않습니다.</p>
      {error && <p role="alert">{error}</p>}
      <button type="button" onClick={() => { resetKeyboardBindings(); setError(null); }}>기본 키로 되돌리기</button>
      <div className="key-bindings-list">
        {Object.keys(inputActions).map((actionId) => {
          const action = actionId as InputAction;
          const label = actionLabels[action];
          if (!label) return null;
          return bindings[action].map((binding, slot) => {
            if (binding.device !== 'keyboard') return null;
            return (
              <label className="key-binding" key={`${action}-${slot}`}>
                <span>{label}{bindings[action].length > 1 ? ` ${slot + 1}` : ''}</span>
                <select
                  value={binding.key}
                  onChange={(event) => {
                    const result = setKeyboardBinding(action, slot, event.currentTarget.value);
                    setError(result.ok ? null : result.reason === 'conflict'
                      ? `${label}: ${actionLabels[result.conflictWith ?? action] ?? result.conflictWith}와 키가 겹칩니다.`
                      : `${label}: 사용할 수 없는 키입니다.`);
                  }}
                >
                  {keyboardKeys.map((key) => <option key={key} value={key}>{key}</option>)}
                </select>
              </label>
            );
          });
        })}
      </div>
    </section>
  );
}
