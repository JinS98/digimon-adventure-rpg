import { decodeSaveData, encodeSaveData, type SaveData } from '../domain/saveData';

export const SAVE_KEY = 'digimon-adventure-save';

export function loadSave(storage: Pick<Storage, 'getItem'> | null): SaveData | null {
  try {
    const raw = storage?.getItem(SAVE_KEY);
    return raw ? decodeSaveData(JSON.parse(raw)) : null;
  } catch { return null; }
}

export function saveSnapshot(storage: Pick<Storage, 'setItem'> | null, save: SaveData): boolean {
  try {
    if (!storage) return false;
    storage.setItem(SAVE_KEY, encodeSaveData(save));
    return true;
  } catch { return false; }
}
