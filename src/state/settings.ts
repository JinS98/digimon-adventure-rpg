import { create, type StateCreator } from 'zustand';
import type { Difficulty } from '../domain/difficulty';
import type { InputAction } from '../domain/inputActions';
import { rebindKeyboard, type BindingMap, type RebindResult } from '../domain/keyBindings';
import { getBrowserSettingsStorage, loadSettings, saveSettings, type SettingsStorage, type SettingsStorageStatus } from '../storage/settingsStorage';

export type SettingsState = {
  difficulty: Difficulty;
  battleActive: boolean;
  bindings: BindingMap;
  storageStatus: SettingsStorageStatus;
  setDifficulty: (difficulty: Difficulty) => void;
  setBattleActive: (active: boolean) => void;
  setKeyboardBinding: (action: InputAction, slot: number, key: string) => RebindResult;
};

export function createSettingsState(storage: SettingsStorage | null): StateCreator<SettingsState> {
  return (set, get) => {
    const initial = loadSettings(storage);
    return {
      ...initial.settings,
      battleActive: false,
      storageStatus: initial.status,
      setDifficulty: (difficulty) => {
        const current = get();
        if (current.battleActive || difficulty === current.difficulty) return;
        const settings = { difficulty, bindings: current.bindings };
        set({ difficulty, storageStatus: saveSettings(storage, settings) ? 'saved' : 'save-error' });
      },
      setBattleActive: (active) => {
        if (get().battleActive !== active) set({ battleActive: active });
      },
      setKeyboardBinding: (action, slot, key) => {
        const current = get();
        const result = rebindKeyboard(current.bindings, action, slot, key);
        if (result.ok && result.bindings !== current.bindings) {
          const settings = { difficulty: current.difficulty, bindings: result.bindings };
          set({ bindings: result.bindings, storageStatus: saveSettings(storage, settings) ? 'saved' : 'save-error' });
        }
        return result;
      },
    };
  };
}

export const useSettings = create<SettingsState>(createSettingsState(getBrowserSettingsStorage()));
