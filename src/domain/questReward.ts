import { quests, type QuestId } from '../data/quests';
import type { ProgressData } from './progressData';
import { MAX_FORM_ENERGY } from './formSwitch';
import { addStoryFlag } from './storyFlag';

export function claimQuestReward(progress: ProgressData, questId: QuestId): ProgressData {
  if (!Object.hasOwn(quests, questId)) throw new Error('Unknown quest ID');
  const quest = quests[questId];
  const claimFlag = `quest-reward:${questId}`;
  if (progress.questStates[questId]?.status !== 'completed' || progress.flags.includes(claimFlag)) {
    return progress;
  }
  const experience = progress.experience + quest.reward.experience;
  if (!Number.isSafeInteger(experience)) throw new Error('Quest experience overflow');
  return { ...progress, experience,
    energy: Math.min(MAX_FORM_ENERGY, progress.energy + quest.reward.energy),
    flags: addStoryFlag(progress.flags, claimFlag) };
}
