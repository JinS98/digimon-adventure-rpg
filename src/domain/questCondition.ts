import { resolveActiveTeams, roleTeams, type PartnerId } from './characterResolver';
import { encounters } from '../data/encounters';
import { items } from '../data/items';
import type { FieldSnapshot } from './fieldSnapshot';
import { isStoryFlag } from './storyFlag';
import type { QuestDefinition } from '../data/quests';

export type QuestStep = QuestDefinition['steps'][number];
export type QuestSignal = { kind: QuestStep['kind']; targetId: string };
export type QuestTarget = 'enemy' | 'item' | 'map' | 'player' | 'npc' | 'unavailable';

export function validateQuestDefinition(quest: QuestDefinition): void {
  if (!quest.id.trim() || !quest.chapterId.trim() || !isStoryFlag(quest.completionFlag)
    || quest.requiresFlags?.some((flag) => !isStoryFlag(flag))
    || !Number.isSafeInteger(quest.reward.experience) || quest.reward.experience < 0
    || !Number.isSafeInteger(quest.reward.energy) || quest.reward.energy < 0
    || !quest.steps.length || new Set(quest.steps.map((step) => step.id)).size !== quest.steps.length) {
    throw new Error('Invalid quest definition');
  }
  for (const step of quest.steps) {
    if (!step.id.trim() || !step.targetId.trim()
      || step.count !== undefined && (!Number.isInteger(step.count) || step.count < 1 || step.count > 99)
      || (step.kind === 'meet-role' || step.kind === 'explore') && step.count !== undefined
      || step.kind === 'defeat' && !Object.hasOwn(encounters, step.targetId)
      || step.kind === 'collect' && !Object.hasOwn(items, step.targetId)
      || step.kind === 'explore' && !(['sample-field', 'sample-grove', 'summer-camp'] satisfies FieldSnapshot['mapId'][]).includes(step.targetId as FieldSnapshot['mapId'])
      || step.kind === 'meet-role' && !roleTeams.some((team) => team.roleId === step.targetId)
      || step.kind !== 'defeat' && step.kind !== 'meet-role' && step.kind !== 'collect' && step.kind !== 'explore') {
      throw new Error('Unknown quest target');
    }
  }
}

export function resolveQuestTarget(step: QuestStep, partnerId: PartnerId,
  joinedRoleIds: ReadonlySet<string>): QuestTarget {
  if (step.kind === 'defeat') return 'enemy';
  if (step.kind === 'collect') return 'item';
  if (step.kind === 'explore') return 'map';
  const active = resolveActiveTeams(partnerId, joinedRoleIds);
  if (step.targetId === active.playerTeam.roleId) return 'player';
  return active.npcTeams.some((team) => team.roleId === step.targetId) ? 'npc' : 'unavailable';
}

export function questSignalMatches(step: QuestStep, signal: QuestSignal,
  partnerId: PartnerId, joinedRoleIds: ReadonlySet<string>): boolean {
  if (step.kind !== signal.kind || step.targetId !== signal.targetId) return false;
  const target = resolveQuestTarget(step, partnerId, joinedRoleIds);
  return target === 'enemy' || target === 'item' || target === 'map' || target === 'npc';
}
