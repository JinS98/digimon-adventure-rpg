import { useEffect } from 'react';
import type { KeyboardKey } from '../domain/inputActions';

export function matchesPauseKey(code: string, key: KeyboardKey): boolean {
  const digitNames = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];
  if (key === 'ESC') return code === 'Escape';
  if (key === 'SPACE') return code === 'Space';
  if (key === 'SHIFT') return code === 'ShiftLeft' || code === 'ShiftRight';
  if (['UP', 'DOWN', 'LEFT', 'RIGHT'].includes(key)) return code === `Arrow${key[0]}${key.slice(1).toLowerCase()}`;
  if (key.length === 1) return code === `Key${key}`;
  const digit = digitNames.indexOf(key);
  return digit >= 0 && code === `Digit${digit}`;
}

export function PausePanel({ paused, disabled, pauseKey, onToggle }: {
  paused: boolean; disabled: boolean; pauseKey: KeyboardKey; onToggle: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || !matchesPauseKey(event.code, pauseKey) || disabled
        || event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
      event.preventDefault();
      onToggle();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disabled, onToggle, pauseKey]);
  return <div className="pause-control">
    <button type="button" disabled={disabled} onClick={onToggle}>{paused ? '게임 재개' : '일시정지'}</button>
    {paused && <div className="pause-overlay" role="dialog" aria-modal="true" aria-label="일시정지">
      <h2>일시정지</h2><p>필드와 전투 진행이 멈췄습니다.</p>
      <button type="button" onClick={onToggle}>게임 재개</button>
    </div>}
  </div>;
}
