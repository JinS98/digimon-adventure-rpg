import type { ExpressionId } from '../data/dialogues';
import type { ResolvedLine } from '../domain/dialogue';
import type { RoleId } from '../domain/dialogue';
import { childPortraitPath } from '../data/childNpcArt';

export function DialoguePortrait({ speaker, playerRoleId, expression = 'neutral' }: {
  speaker: ResolvedLine['speaker']; playerRoleId: RoleId; expression?: ExpressionId;
}) {
  const roleId = speaker === 'player' ? playerRoleId : speaker;
  return <span className={`dialogue-portrait dialogue-portrait-${speaker}`}
    data-portrait-role={speaker} data-expression={expression} aria-label={`${roleId} · ${expression} 초상화`}>
    <img src={childPortraitPath(roleId, expression)} alt="" aria-hidden="true" />
  </span>;
}
