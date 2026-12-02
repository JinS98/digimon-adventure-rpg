import { roleTeams, type PartnerId } from './characterResolver';
import type { RoleId } from './dialogue';
import { dialogues } from '../data/dialogues';

export type StoryCommand =
  | { kind: 'start-dialogue'; dialogueId: keyof typeof dialogues; actorRoleId: RoleId }
  | { kind: 'set-flag'; flag: string };

export type StoryEvent = {
  id: string;
  requiresFlags: readonly string[];
  playerRoleId?: RoleId;
  commands: readonly StoryCommand[];
};

export type ResolvedStoryCommand =
  | { kind: 'start-dialogue'; dialogueId: keyof typeof dialogues; actorRoleId: RoleId; actor: 'player' | 'npc' }
  | { kind: 'set-flag'; flag: string };

export function executeStoryEvent(event: StoryEvent, context: {
  partnerId: PartnerId; flags: ReadonlySet<string>;
}): { executed: boolean; commands: ResolvedStoryCommand[]; flags: ReadonlySet<string> } {
  const playerTeam = roleTeams.find((team) => team.partnerId === context.partnerId);
  if (!playerTeam || !event.id.trim() || !event.commands.length) throw new Error('Invalid story event');
  if (event.requiresFlags.some((flag) => !flag.trim())) throw new Error('Invalid story condition');
  for (const command of event.commands) {
    if (command.kind === 'start-dialogue') {
      if (!Object.hasOwn(dialogues, command.dialogueId)
        || !roleTeams.some((team) => team.roleId === command.actorRoleId)) {
        throw new Error('Unknown story command reference');
      }
    } else if (command.kind === 'set-flag') {
      if (!command.flag.trim()) throw new Error('Invalid story flag');
    } else throw new Error('Unknown story command');
  }
  if (event.playerRoleId && !roleTeams.some((team) => team.roleId === event.playerRoleId)) {
    throw new Error('Unknown story role');
  }
  if ((event.playerRoleId && event.playerRoleId !== playerTeam.roleId)
    || event.requiresFlags.some((flag) => !context.flags.has(flag))) {
    return { executed: false, commands: [], flags: context.flags };
  }
  const flags = new Set(context.flags);
  const commands: ResolvedStoryCommand[] = event.commands.map((command) => {
    if (command.kind === 'set-flag') {
      flags.add(command.flag);
      return command;
    }
    return { ...command, actor: command.actorRoleId === playerTeam.roleId ? 'player' : 'npc' };
  });
  return { executed: true, commands, flags };
}
