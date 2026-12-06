import { quests, type QuestDefinition, type QuestId } from '../data/quests';
import type { ProgressData } from '../domain/progressData';

export function QuestTracker({ progress }: { progress: ProgressData }) {
  return <section className="quest-tracker" aria-label="퀘스트 추적">
    <h2>퀘스트</h2>
    <ul>{(Object.keys(quests) as QuestId[]).filter((id) => {
      const required = (quests[id] as QuestDefinition).requiresFlags;
      return !required || required.every((flag) => progress.flags.includes(flag))
        || progress.questStates[id]?.status === 'completed';
    }).map((id) => {
      const quest = quests[id];
      const state = progress.questStates[id];
      const completed = state?.status === 'completed';
      const step = quest.steps[state?.stepIndex ?? 0];
      const count = step && 'count' in step ? step.count : undefined;
      return <li key={id} data-quest-id={id}>
        <strong>{quest.title}</strong> · {completed ? '완료' : step?.label ?? '목표 대기'}
        {!completed && count && <span> ({state?.stepProgress ?? 0}/{count})</span>}
      </li>;
    })}</ul>
  </section>;
}
