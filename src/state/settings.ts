import { create } from 'zustand';
import type { Difficulty } from '../domain/difficulty';
import type { InputAction } from '../domain/inputActions';
import { createDefaultBindings, rebindKeyboard, type BindingMap, type RebindResult } from '../domain/keyBindings';

type SettingsState = {
  difficulty: Difficulty;
  bindings: BindingMap;
  setDifficulty: (difficulty: Difficulty) => void;
  setKeyboardBinding: (action: InputAction, slot: number, key: string) => RebindResult;
};

export const useSettings = create<SettingsState>((set, get) => ({
  difficulty: 'normal',
  bindings: createDefaultBindings(),
  setDifficulty: (difficulty) => set({ difficulty }),
  setKeyboardBinding: (action, slot, key) => {
    const result = rebindKeyboard(get().bindings, action, slot, key);
    if (result.ok && result.bindings !== get().bindings) set({ bindings: result.bindings });
    return result;
  },
}));
