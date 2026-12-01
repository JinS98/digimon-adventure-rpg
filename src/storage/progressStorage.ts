import { decodeProgress, defaultProgress, type ProgressData } from '../domain/progressData';

const KEY = 'digimon-adventure-progress';

export function loadProgress(storage: Pick<Storage, 'getItem'> | null): ProgressData {
  try {
    const raw = storage?.getItem(KEY);
    return raw ? decodeProgress(JSON.parse(raw)) ?? defaultProgress() : defaultProgress();
  } catch { return defaultProgress(); }
}

export function saveProgress(storage: Pick<Storage, 'setItem'> | null, progress: ProgressData): boolean {
  try { storage?.setItem(KEY, JSON.stringify(progress)); return Boolean(storage); }
  catch { return false; }
}
