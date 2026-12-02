import { difficultyProfiles, type Difficulty } from '../domain/difficulty';

const descriptions: Record<Difficulty, string> = {
  easy: '전투를 여유롭게 익히는 설정',
  normal: '기본 전투 설정',
  hard: '강한 적에게 도전하는 설정',
};

export function DifficultySelect({ value, onChange, disabled = false }: {
  value: Difficulty; onChange: (difficulty: Difficulty) => void; disabled?: boolean;
}) {
  return (
    <fieldset className="difficulty-select">
      <legend>난이도 선택</legend>
      <p id="difficulty-help">{disabled ? '전투 중에는 난이도를 변경할 수 없습니다.'
        : '선택한 난이도는 저장되며 다음 전투부터 적용됩니다.'}</p>
      <div className="difficulty-options">
        {(Object.keys(difficultyProfiles) as Difficulty[]).map((id) => (
          <label className="difficulty-option" key={id}>
            <input type="radio" name="difficulty" value={id} checked={value === id} disabled={disabled}
              aria-describedby="difficulty-help" onChange={() => onChange(id)} />
            <span><strong>{difficultyProfiles[id].label}</strong><small>{descriptions[id]}</small></span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
