import { roleTeams, type PartnerId } from './characterResolver';
import type { Dialogue, DialogueLine } from '../data/dialogues';

export type RoleId = typeof roleTeams[number]['roleId'];
export type DialogueContext = {
  playerName: string;
  partnerName: string;
  partnerId: PartnerId;
  flags: ReadonlySet<string>;
};
export type ResolvedLine = { id: string; speaker: 'player' | RoleId; text: string };

const tokenPattern = /\{\{([^{}]+)\}\}/g;
const validTokens = new Set(['player.name', 'player.partner']);

export function validateDialogue(dialogue: Dialogue): void {
  if (!dialogue.id.trim() || !dialogue.lines.length) throw new Error('Invalid dialogue ID or empty lines');
  const ids = new Set<string>();
  for (const line of dialogue.lines) {
    if (!line.id.trim() || ids.has(line.id) || !line.text.trim()) throw new Error('Invalid dialogue line');
    ids.add(line.id);
    if (!roleTeams.some((team) => team.roleId === line.speakerRoleId)
      || (line.playerRoleId && !roleTeams.some((team) => team.roleId === line.playerRoleId))) {
      throw new Error('Unknown dialogue role');
    }
    for (const match of line.text.matchAll(tokenPattern)) {
      if (!validTokens.has(match[1])) throw new Error('Unknown dialogue token');
    }
    if (line.requiresFlags?.some((flag) => !flag.trim())) throw new Error('Invalid dialogue flag');
  }
}

export function resolveDialogue(dialogue: Dialogue, context: DialogueContext): ResolvedLine[] {
  validateDialogue(dialogue);
  const playerTeam = roleTeams.find((team) => team.partnerId === context.partnerId);
  if (!playerTeam || !context.playerName.trim() || !context.partnerName.trim()) {
    throw new Error('Invalid dialogue context');
  }
  return dialogue.lines.filter((line: DialogueLine) =>
    (!line.playerRoleId || line.playerRoleId === playerTeam.roleId)
    && (!line.requiresFlags || line.requiresFlags.every((flag) => context.flags.has(flag))))
    .map((line) => ({ id: line.id,
      speaker: line.speakerRoleId === playerTeam.roleId ? 'player' as const : line.speakerRoleId,
      text: line.text.replace(tokenPattern, (_match, token: string) =>
        token === 'player.name' ? context.playerName : context.partnerName),
    }));
}
