import type { ExpressionId } from '../data/dialogues';
import type { ResolvedLine } from '../domain/dialogue';

export function DialoguePortrait({ speaker, expression = 'neutral' }: {
  speaker: ResolvedLine['speaker']; expression?: ExpressionId;
}) {
  return <span className={`dialogue-portrait dialogue-portrait-${speaker}`}
    data-portrait-role={speaker} data-expression={expression} aria-label={`${speaker} · ${expression} 임시 초상화`}>
    <img src={`/assets/portraits/placeholder-${expression}.svg`} alt="" aria-hidden="true" />
  </span>;
}
