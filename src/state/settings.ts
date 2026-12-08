import { create, type StateCreator } from 'zustand';
import type { Difficulty } from '../domain/difficulty';
import type { InputAction } from '../domain/inputActions';
import { createDefaultBindings, rebindKeyboard, type BindingMap, type RebindResult } from '../domain/keyBindings';
import { getBrowserSettingsStorage, loadSettings, saveSettings, type SettingsStorage, type SettingsStorageStatus } from '../storage/settingsStorage';
import type { AccessibilitySettings, AudioSettings } from '../domain/settingsData';
import { isPixelScaleMode, type PixelScaleMode } from '../domain/settingsData';

export type SettingsState = {
  difficulty: Difficulty;
  battleActive: boolean;
  bindings: BindingMap;
  audio: AudioSettings;
  accessibility: AccessibilitySettings;
  pixelScaleMode: PixelScaleMode;
  storageStatus: SettingsStorageStatus;
  setDifficulty: (difficulty: Difficulty) => void;
  setBattleActive: (active: boolean) => void;
  setKeyboardBinding: (action: InputAction, slot: number, key: string) => RebindResult;
  setAudioVolume: (volume: number) => void;
  setAudioMuted: (muted: boolean) => void;
  setAccessibility: (settings: AccessibilitySettings) => void;
  setPixelScaleMode: (mode: PixelScaleMode) => void;
  resetKeyboardBindings: () => void;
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
        const settings = { difficulty, bindings: current.bindings, audio: current.audio,
          accessibility: current.accessibility, pixelScaleMode: current.pixelScaleMode };
        set({ difficulty, storageStatus: saveSettings(storage, settings) ? 'saved' : 'save-error' });
      },
      setBattleActive: (active) => {
        if (get().battleActive !== active) set({ battleActive: active });
      },
      setKeyboardBinding: (action, slot, key) => {
        const current = get();
        const result = rebindKeyboard(current.bindings, action, slot, key);
        if (result.ok && result.bindings !== current.bindings) {
          const settings = { difficulty: current.difficulty, bindings: result.bindings,
            audio: current.audio, accessibility: current.accessibility, pixelScaleMode: current.pixelScaleMode };
          set({ bindings: result.bindings, storageStatus: saveSettings(storage, settings) ? 'saved' : 'save-error' });
        }
        return result;
      },
      setAudioVolume: (volume) => {
        if (!Number.isFinite(volume) || volume < 0 || volume > 1 || volume === get().audio.volume) return;
        const current = get();
        const audio = { ...current.audio, volume };
        set({ audio, storageStatus: saveSettings(storage, { difficulty: current.difficulty,
          bindings: current.bindings, audio, accessibility: current.accessibility,
          pixelScaleMode: current.pixelScaleMode }) ? 'saved' : 'save-error' });
      },
      setAudioMuted: (muted) => {
        if (typeof muted !== 'boolean' || muted === get().audio.muted) return;
        const current = get();
        const audio = { ...current.audio, muted };
        set({ audio, storageStatus: saveSettings(storage, { difficulty: current.difficulty,
          bindings: current.bindings, audio, accessibility: current.accessibility,
          pixelScaleMode: current.pixelScaleMode }) ? 'saved' : 'save-error' });
      },
      setAccessibility: (accessibility) => {
        if (typeof accessibility.largeText !== 'boolean' || typeof accessibility.highContrast !== 'boolean') return;
        const current = get();
        if (current.accessibility.largeText === accessibility.largeText
          && current.accessibility.highContrast === accessibility.highContrast) return;
        set({ accessibility, storageStatus: saveSettings(storage, { difficulty: current.difficulty,
          bindings: current.bindings, audio: current.audio, accessibility,
          pixelScaleMode: current.pixelScaleMode }) ? 'saved' : 'save-error' });
      },
      setPixelScaleMode: (pixelScaleMode) => {
        if (!isPixelScaleMode(pixelScaleMode) || pixelScaleMode === get().pixelScaleMode) return;
        const current = get();
        set({ pixelScaleMode, storageStatus: saveSettings(storage, { difficulty: current.difficulty,
          bindings: current.bindings, audio: current.audio, accessibility: current.accessibility,
          pixelScaleMode }) ? 'saved' : 'save-error' });
      },
      resetKeyboardBindings: () => {
        const current = get();
        const bindings = createDefaultBindings();
        set({ bindings, storageStatus: saveSettings(storage, { difficulty: current.difficulty,
          bindings, audio: current.audio, accessibility: current.accessibility,
          pixelScaleMode: current.pixelScaleMode }) ? 'saved' : 'save-error' });
      },
    };
  };
}

export const useSettings = create<SettingsState>(createSettingsState(getBrowserSettingsStorage()));
