import { resolveActiveTeams, roleTeams, type PartnerId } from './characterResolver';
import type { RoleId } from './dialogue';
import { dialogues } from '../data/dialogues';
import { isStoryFlag } from './storyFlag';

export type StoryCommand =
  | { kind: 'start-dialogue'; dialogueId: keyof typeof dialogues; actorRoleId: RoleId }
  | { kind: 'move-actor'; actorRoleId: RoleId; x: number; y: number }
  | { kind: 'focus-camera'; actorRoleId: RoleId; durationMs: number; holdMs: number }
  | { kind: 'screen-transition'; color: 'black' | 'white'; durationMs: number }
  | { kind: 'set-flag'; flag: string };

export type StoryEvent = {
  id: string;
  requiresFlags: readonly string[];
  playerRoleId?: RoleId;
  commands: readonly StoryCommand[];
};

export type ResolvedStoryCommand =
  | { kind: 'start-dialogue'; dialogueId: keyof typeof dialogues; actorRoleId: RoleId; actor: 'player' | 'npc' }
  | { kind: 'move-actor'; actorRoleId: RoleId; actor: 'player' | 'npc'; x: number; y: number }
  | { kind: 'focus-camera'; actorRoleId: RoleId; actor: 'player' | 'npc'; durationMs: number; holdMs: number }
  | { kind: 'screen-transition'; color: 'black' | 'white'; durationMs: number }
  | { kind: 'set-flag'; flag: string };

export function executeStoryEvent(event: StoryEvent, context: {
  partnerId: PartnerId; flags: ReadonlySet<string>; joinedRoleIds?: ReadonlySet<string>;
}): { executed: boolean; commands: ResolvedStoryCommand[]; flags: ReadonlySet<string> } {
  const playerTeam = roleTeams.find((team) => team.partnerId === context.partnerId);
  if (!playerTeam || !event.id.trim() || !event.commands.length) throw new Error('Invalid story event');
  if (event.requiresFlags.some((flag) => !isStoryFlag(flag))) throw new Error('Invalid story condition');
  for (const command of event.commands) {
    if (command.kind === 'start-dialogue') {
      if (!Object.hasOwn(dialogues, command.dialogueId)
        || !roleTeams.some((team) => team.roleId === command.actorRoleId)) {
        throw new Error('Unknown story command reference');
      }
    } else if (command.kind === 'move-actor' || command.kind === 'focus-camera') {
      if (!roleTeams.some((team) => team.roleId === command.actorRoleId)
        || (command.kind === 'move-actor' && (!Number.isFinite(command.x) || !Number.isFinite(command.y)))
        || (command.kind === 'focus-camera' && (!Number.isInteger(command.durationMs)
          || command.durationMs < 100 || command.durationMs > 5000
          || !Number.isInteger(command.holdMs) || command.holdMs < 0 || command.holdMs > 5000))) {
        throw new Error('Invalid story actor cue');
      }
      const active = resolveActiveTeams(context.partnerId,
        context.joinedRoleIds ?? new Set(roleTeams.map((team) => team.roleId)));
      if (command.actorRoleId !== active.playerTeam.roleId
        && !active.npcTeams.some((team) => team.roleId === command.actorRoleId)) {
        throw new Error('Story actor is not active');
      }
    } else if (command.kind === 'screen-transition') {
      if (!['black', 'white'].includes(command.color)
        || !Number.isInteger(command.durationMs) || command.durationMs < 100
        || command.durationMs > 2000) throw new Error('Invalid screen transition');
    } else if (command.kind === 'set-flag') {
      if (!isStoryFlag(command.flag)) throw new Error('Invalid story flag');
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
    if (command.kind === 'screen-transition') return command;
    return { ...command, actor: command.actorRoleId === playerTeam.roleId ? 'player' : 'npc' };
  });
  return { executed: true, commands, flags };
}
