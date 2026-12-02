import { unlockedJournalEntries } from '../domain/storyJournal';
import type { ProgressData } from '../domain/progressData';

export function StoryJournal({ progress }: { progress: ProgressData }) {
  const entries = unlockedJournalEntries(new Set(progress.flags));
  return <section className="story-journal" aria-label="스토리 일지">
    <h2>스토리 일지</h2>
    {entries.length ? <ol>{entries.map((entry) => <li key={entry.id} data-entry-id={entry.id}>
      <strong>{entry.title}</strong><p>{entry.summary}</p>
    </li>)}</ol> : <p>아직 기록된 이야기가 없습니다.</p>}
  </section>;
}
