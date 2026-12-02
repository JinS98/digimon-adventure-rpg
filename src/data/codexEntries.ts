import { starterPartners } from './starterPartners';

export type CodexId = typeof starterPartners[number]['partnerId']
  | 'greymon' | 'garurumon' | 'roamer' | 'guardian';
export const codexEntries: ReadonlyArray<{ id: CodexId; label: string; kind: 'partner' | 'evolution' | 'enemy' }> = [
  ...starterPartners.map((entry) => ({ id: entry.partnerId, label: entry.partner,
    kind: 'partner' as const })),
  { id: 'greymon', label: '그레이몬', kind: 'evolution' },
  { id: 'garurumon', label: '가루루몬', kind: 'evolution' },
  { id: 'roamer', label: '필드 순찰 개체', kind: 'enemy' },
  { id: 'guardian', label: '숲 수호 개체', kind: 'enemy' },
];

export function isCodexId(value: string): value is CodexId {
  return codexEntries.some((entry) => entry.id === value);
}
