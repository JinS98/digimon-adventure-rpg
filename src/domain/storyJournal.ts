import { journalEntries, type JournalEntry } from '../data/journalEntries';
import { isStoryFlag } from './storyFlag';

export function validateJournalEntries(entries: readonly JournalEntry[]): void {
  const ids = new Set<string>();
  for (const entry of entries) {
    if (!entry.id.trim() || ids.has(entry.id) || !entry.title.trim() || !entry.summary.trim()
      || !entry.requiredFlags.length || entry.requiredFlags.some((flag) => !isStoryFlag(flag))) {
      throw new Error('Invalid journal entry');
    }
    ids.add(entry.id);
  }
}

export function unlockedJournalEntries(flags: ReadonlySet<string>): readonly JournalEntry[] {
  validateJournalEntries(journalEntries);
  return journalEntries.filter((entry) => entry.requiredFlags.every((flag) => flags.has(flag)));
}
