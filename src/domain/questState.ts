import { quests, type QuestDefinition, type QuestId } from '../data/quests';
import type { ProgressData } from './progressData';

export type QuestState = { status: 'available' | 'active' | 'completed'; stepIndex: number };

export function isQuestState(questId: string, value: unknown): value is QuestState {
  if (!Object.hasOwn(quests, questId) || !value || typeof value !== 'object') return false;
  const state = value as Partial<QuestState>;
  const stepCount = quests[questId as QuestId].steps.length;
  return Number.isInteger(state.stepIndex) && state.stepIndex! >= 0
    && (state.status === 'available' && state.stepIndex === 0
      || state.status === 'active' && state.stepIndex! < stepCount
      || state.status === 'completed' && state.stepIndex === stepCount);
}

export function startQuest(definition: QuestDefinition, state: QuestState): QuestState {
  if (!definition.steps.length || !definition.id.trim() || !definition.completionFlag.trim()) {
    throw new Error('Invalid quest definition');
  }
  if (state.status !== 'available' || state.stepIndex !== 0) return state;
  return { status: 'active', stepIndex: 0 };
}

export function advanceQuest(definition: QuestDefinition, state: QuestState, stepId: string): QuestState {
  if (state.status !== 'active' || definition.steps[state.stepIndex]?.id !== stepId) return state;
  const next = state.stepIndex + 1;
  return { status: next === definition.steps.length ? 'completed' : 'active', stepIndex: next };
}

export function applyQuestStep(progress: ProgressData, questId: QuestId, stepId: string): ProgressData {
  const definition = quests[questId];
  const current = progress.questStates[questId] ?? { status: 'available', stepIndex: 0 };
  const active = startQuest(definition, current);
  const next = advanceQuest(definition, active, stepId);
  if (next === current || next === active && active !== current) return progress;
  const flags = next.status === 'completed'
    ? [...new Set([...progress.flags, definition.completionFlag])] : progress.flags;
  return { ...progress, questStates: { ...progress.questStates, [questId]: next }, flags };
}
