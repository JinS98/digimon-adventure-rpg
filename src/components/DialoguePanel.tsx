import type { ResolvedLine } from '../domain/dialogue';
import { DialoguePortrait } from './DialoguePortrait';

export function DialoguePanel({ lines, index, onNext, onClose }: {
  lines: readonly ResolvedLine[];
  index: number;
  onNext: () => void;
  onClose: () => void;
}) {
  const line = lines[index];
  if (!line) return null;
  return (
    <section className="dialogue-panel" aria-label="대화" aria-live="polite">
      <header><DialoguePortrait speaker={line.speaker} expression={line.expression} />
        <strong>{line.speaker === 'player' ? '플레이어' : `동료 · ${line.speaker}`}</strong>
        <span>{index + 1}/{lines.length}</span></header>
      <p>{line.text}</p>
      <div><button type="button" onClick={onNext}>{index + 1 < lines.length ? '다음' : '대화 종료'}</button>
        <button type="button" onClick={onClose}>닫기</button></div>
    </section>
  );
}
