import { quests, type QuestDefinition, type QuestId } from '../data/quests';
import type { ProgressData } from './progressData';
import { questSignalMatches, resolveQuestTarget, validateQuestDefinition, type QuestSignal } from './questCondition';
import { roleTeams } from './characterResolver';
import { companionTeams } from '../data/companionTeams';
import { addStoryFlag } from './storyFlag';

export type QuestState = { status: 'available' | 'active' | 'completed'; stepIndex: number; stepProgress?: number };

export function isQuestState(questId: string, value: unknown): value is QuestState {
  if (!Object.hasOwn(quests, questId) || !value || typeof value !== 'object') return false;
  const state = value as Partial<QuestState>;
  const quest = quests[questId as QuestId];
  const stepCount = quest.steps.length;
  const step = quest.steps[state.stepIndex ?? -1];
  return Number.isInteger(state.stepIndex) && state.stepIndex! >= 0
    && (state.status === 'available' && state.stepIndex === 0 && state.stepProgress === undefined
      || state.status === 'active' && state.stepIndex! < stepCount
        && (state.stepProgress === undefined || (step?.kind === 'defeat' || step?.kind === 'collect')
          && Number.isInteger(state.stepProgress) && state.stepProgress! > 0
          && state.stepProgress! < (step.count ?? 1))
      || state.status === 'completed' && state.stepIndex === stepCount && state.stepProgress === undefined);
}

export function startQuest(definition: QuestDefinition, state: QuestState): QuestState {
  validateQuestDefinition(definition);
  if (state.status !== 'available' || state.stepIndex !== 0) return state;
  return { status: 'active', stepIndex: 0 };
}

export function advanceQuest(definition: QuestDefinition, state: QuestState, stepId: string): QuestState {
  if (state.status !== 'active' || definition.steps[state.stepIndex]?.id !== stepId) return state;
  const step = definition.steps[state.stepIndex];
  if ((step.kind === 'defeat' || step.kind === 'collect')
    && (state.stepProgress ?? 0) + 1 < (step.count ?? 1)) {
    return { status: 'active', stepIndex: state.stepIndex, stepProgress: (state.stepProgress ?? 0) + 1 };
  }
  const next = state.stepIndex + 1;
  return { status: next === definition.steps.length ? 'completed' : 'active', stepIndex: next };
}

export function applyQuestStep(progress: ProgressData, questId: QuestId, signal: QuestSignal,
  joinedRoleIds: ReadonlySet<string> = new Set(roleTeams.map((team) => team.roleId))): ProgressData {
  const definition = quests[questId];
  if ('requiresFlags' in definition && definition.requiresFlags.some((flag) => !progress.flags.includes(flag)))
    return progress;
  const current = progress.questStates[questId] ?? { status: 'available', stepIndex: 0 };
  const active = startQuest(definition, current);
  const step = definition.steps[active.stepIndex];
  if (active.status !== 'active' || !step
    || !questSignalMatches(step, signal, progress.player.partnerId, joinedRoleIds)) return progress;
  let next = advanceQuest(definition, active, step.id);
  while (next.status === 'active') {
    const following = definition.steps[next.stepIndex];
    if (!following || following.kind !== 'meet-role') break;
    const target = resolveQuestTarget(following, progress.player.partnerId, joinedRoleIds);
    const team = companionTeams.find((entry) => entry.roleId === following.targetId);
    if (target !== 'player' && !(target === 'npc' && team
      && progress.joinedRoleIds.includes(team.roleId) && progress.flags.includes(team.contactFlag))) break;
    next = advanceQuest(definition, next, following.id);
  }
  if (next === current || next === active && active !== current) return progress;
  const flags = next.status === 'completed'
    ? addStoryFlag(progress.flags, definition.completionFlag) : progress.flags;
  return { ...progress, questStates: { ...progress.questStates, [questId]: next }, flags };
}

export function reconcileMetRoleQuestSteps(progress: ProgressData): ProgressData {
  let next = progress;
  for (const id of Object.keys(quests) as QuestId[]) {
    const state = next.questStates[id];
    const step = state?.status === 'active' ? quests[id].steps[state.stepIndex] : null;
    if (!step || step.kind !== 'meet-role') continue;
    const team = companionTeams.find((entry) => entry.roleId === step.targetId);
    if (!team || !next.joinedRoleIds.includes(team.roleId)
      || !next.flags.includes(team.contactFlag)) continue;
    next = applyQuestStep(next, id, { kind: 'meet-role', targetId: team.roleId });
  }
  return next;
}
