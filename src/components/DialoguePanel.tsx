import { useEffect, useState } from 'react';
import type { ResolvedLine } from '../domain/dialogue';
import { DialoguePortrait } from './DialoguePortrait';
import { dialogueCharacters, visibleDialogueText } from '../domain/dialogueTyping';
import type { RoleId } from '../domain/dialogue';

export function DialoguePanel({ lines, index, playerName, playerRoleId, onNext, onClose }: {
  lines: readonly ResolvedLine[];
  index: number;
  playerName: string;
  playerRoleId: RoleId;
  onNext: () => void;
  onClose: () => void;
}) {
  const line = lines[index];
  const key = line ? `${line.id}:${line.text}` : '';
  const characters = dialogueCharacters(line?.text ?? '');
  const [typing, setTyping] = useState({ key, count: 0 });
  const count = typing.key === key ? typing.count : 0;
  useEffect(() => {
    if (!line) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) {
      setTyping({ key, count: characters.length });
      return;
    }
    if (count >= characters.length) return;
    const timer = window.setTimeout(() => setTyping((current) => ({
      key, count: current.key === key ? Math.min(characters.length, current.count + 1) : 1,
    })), 35);
    return () => window.clearTimeout(timer);
  }, [key, count, characters.length, line]);
  if (!line) return null;
  return (
    <section className="dialogue-panel" aria-label="대화" aria-live="polite">
      <header><DialoguePortrait speaker={line.speaker} playerRoleId={playerRoleId} expression={line.expression} />
        <strong>{line.speaker === 'player' ? playerName : `동료 · ${line.speaker}`}</strong>
        <span>{index + 1}/{lines.length}</span></header>
      <p aria-label={line.text} aria-live="off">{visibleDialogueText(characters, count)}</p>
      <div><button type="button" onClick={() => {
        if (count < characters.length) setTyping({ key, count: characters.length });
        else onNext();
      }}>{count < characters.length ? '타이핑 건너뛰기' : index + 1 < lines.length ? '다음' : '대화 종료'}</button>
        <button type="button" onClick={onClose}>닫기</button></div>
    </section>
  );
}
