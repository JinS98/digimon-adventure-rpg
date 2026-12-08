import { describe, expect, it } from 'vitest';
import { createStore } from 'zustand/vanilla';
import { createSettingsState } from '../state/settings';
import { loadSettings, SETTINGS_STORAGE_KEY, type SettingsStorage } from './settingsStorage';
import { SETTINGS_SCHEMA_VERSION } from '../domain/settingsData';

function memoryStorage(initial?: string): SettingsStorage & { read(): string | null } {
  let value = initial ?? null;
  return {
    getItem: () => value,
    setItem: (_key, next) => { value = next; },
    read: () => value,
  };
}

describe('settings persistence', () => {
  it('locks difficulty during battle and restores editing afterward without persisting the lock', () => {
    const storage = memoryStorage();
    const store = createStore(createSettingsState(storage));
    store.getState().setBattleActive(true);
    store.getState().setDifficulty('hard');
    expect(store.getState().difficulty).toBe('normal');
    expect(storage.read()).toBeNull();
    store.getState().setBattleActive(false);
    store.getState().setDifficulty('hard');
    expect(store.getState().difficulty).toBe('hard');
    expect(JSON.parse(storage.read()!)).not.toHaveProperty('battleActive');
  });
  it('restores difficulty and rebound keys in a fresh store', () => {
    const storage = memoryStorage();
    const first = createStore(createSettingsState(storage));
    expect(first.getState().storageStatus).toBe('defaults');
    first.getState().setDifficulty('hard');
    expect(first.getState().setKeyboardBinding('moveRight', 0, 'H').ok).toBe(true);
    expect(first.getState().storageStatus).toBe('saved');

    const second = createStore(createSettingsState(storage));
    expect(second.getState().storageStatus).toBe('loaded');
    expect(second.getState().difficulty).toBe('hard');
    expect(second.getState().bindings.moveRight[0]).toEqual({ device: 'keyboard', key: 'H' });
    expect(JSON.parse(storage.read()!).schemaVersion).toBe(SETTINGS_SCHEMA_VERSION);
  });

  it('persists the selected pixel output scale and migrates existing settings', () => {
    const storage = memoryStorage(JSON.stringify({ schemaVersion: 4, difficulty: 'normal',
      bindings: createStore(createSettingsState(null)).getState().bindings,
      audio: { volume: 0.5, muted: false }, accessibility: { largeText: false, highContrast: false } }));
    const first = createStore(createSettingsState(storage));
    expect(first.getState().pixelScaleMode).toBe('auto');
    expect(first.getState().storageStatus).toBe('migrated');
    first.getState().setPixelScaleMode('3x');
    const second = createStore(createSettingsState(storage));
    expect(second.getState().pixelScaleMode).toBe('3x');
    expect(second.getState().storageStatus).toBe('loaded');
  });

  it('rewrites version zero settings to the current schema', () => {
    const storage = memoryStorage(JSON.stringify({ schemaVersion: 0, difficulty: 'easy' }));
    const result = loadSettings(storage);
    expect(result.status).toBe('migrated');
    expect(result.settings.difficulty).toBe('easy');
    expect(JSON.parse(storage.read()!)).toMatchObject({ schemaVersion: SETTINGS_SCHEMA_VERSION, difficulty: 'easy' });
  });

  it('migrates version one and restores audio settings after reload', () => {
    const legacy = memoryStorage(JSON.stringify({ schemaVersion: 1, difficulty: 'normal',
      bindings: createStore(createSettingsState(null)).getState().bindings }));
    expect(loadSettings(legacy).status).toBe('migrated');
    const first = createStore(createSettingsState(legacy));
    first.getState().setAudioVolume(0.35);
    first.getState().setAudioMuted(true);
    const second = createStore(createSettingsState(legacy));
    expect(second.getState().audio).toEqual({ volume: 0.35, muted: true });
    first.getState().setAudioVolume(2);
    expect(first.getState().audio.volume).toBe(0.35);
  });

  it('persists accessible display options and resets key bindings', () => {
    const storage = memoryStorage();
    const store = createStore(createSettingsState(storage));
    store.getState().setAccessibility({ largeText: true, highContrast: true });
    expect(store.getState().setKeyboardBinding('inventory', 0, 'J').ok).toBe(true);
    expect(store.getState().bindings.inventory[0]).toEqual({ device: 'keyboard', key: 'J' });
    store.getState().resetKeyboardBindings();
    const loaded = createStore(createSettingsState(storage));
    expect(loaded.getState().accessibility).toEqual({ largeText: true, highContrast: true });
    expect(loaded.getState().bindings.inventory[0]).toEqual({ device: 'keyboard', key: 'I' });
  });

  it('keeps migrated settings in memory when the rewrite fails', () => {
    const storage: SettingsStorage = {
      getItem: () => JSON.stringify({ schemaVersion: 0, difficulty: 'hard' }),
      setItem: () => { throw new Error('quota'); },
    };
    const result = loadSettings(storage);
    expect(result.status).toBe('save-error');
    expect(result.settings.difficulty).toBe('hard');
  });

  it('uses defaults without overwriting corrupted or future settings', () => {
    for (const raw of ['{broken', JSON.stringify({ schemaVersion: 20, difficulty: 'easy' })]) {
      const storage = memoryStorage(raw);
      const result = loadSettings(storage);
      expect(result.status).toBe('invalid');
      expect(result.settings.difficulty).toBe('normal');
      expect(storage.read()).toBe(raw);
    }
  });

  it('reports blocked reads and writes while keeping in-memory edits', () => {
    const storage: SettingsStorage = {
      getItem: () => { throw new Error('blocked'); },
      setItem: () => { throw new Error('quota'); },
    };
    const store = createStore(createSettingsState(storage));
    expect(store.getState().storageStatus).toBe('unavailable');
    store.getState().setDifficulty('easy');
    expect(store.getState().difficulty).toBe('easy');
    expect(store.getState().storageStatus).toBe('save-error');
    expect(store.getState().setKeyboardBinding('moveRight', 0, 'H').ok).toBe(true);
    expect(store.getState().bindings.moveRight[0]).toEqual({ device: 'keyboard', key: 'H' });
    expect(store.getState().storageStatus).toBe('save-error');
  });

  it('does not save rejected changes', () => {
    const storage = memoryStorage();
    const store = createStore(createSettingsState(storage));
    const result = store.getState().setKeyboardBinding('moveRight', 0, 'W');
    expect(result).toEqual({ ok: false, reason: 'conflict', conflictWith: 'moveUp' });
    expect(storage.getItem(SETTINGS_STORAGE_KEY)).toBeNull();
  });
});
