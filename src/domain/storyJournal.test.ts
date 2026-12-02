import { expect, it } from 'vitest';
import { unlockedJournalEntries, validateJournalEntries } from './storyJournal';
import { journalEntries } from '../data/journalEntries';

it('shows only journal entries whose story flags are complete', () => {
  expect(unlockedJournalEntries(new Set())).toEqual([]);
  expect(unlockedJournalEntries(new Set(['roamer-defeated'])).map((entry) => entry.id))
    .toEqual(['first-victory']);
  expect(unlockedJournalEntries(new Set(['roamer-defeated', 'field-research-complete']))
    .map((entry) => entry.id)).toEqual(['first-victory', 'signal-piece']);
});

it('rejects duplicate IDs and unknown flag references', () => {
  expect(() => validateJournalEntries([journalEntries[0], journalEntries[0]])).toThrow();
  expect(() => validateJournalEntries([{ id: 'bad', title: '나쁜 항목', summary: '내용',
    requiredFlags: ['unknown' as never] }])).toThrow();
});
