import { createDefaultBindings } from '../domain/keyBindings';
import { decodeSettings, encodeSettings, defaultAudioSettings, defaultAccessibilitySettings,
  defaultPixelScaleMode, type SettingsData } from '../domain/settingsData';

export const SETTINGS_STORAGE_KEY = 'digimon-adventure-rpg.settings';

export type SettingsStorage = Pick<Storage, 'getItem' | 'setItem'>;
export type SettingsStorageStatus = 'defaults' | 'loaded' | 'migrated' | 'invalid' | 'unavailable' | 'saved' | 'save-error';
export type SettingsLoadResult = { readonly settings: SettingsData; readonly status: SettingsStorageStatus };

function defaultSettings(): SettingsData {
  return { difficulty: 'normal', bindings: createDefaultBindings(), audio: defaultAudioSettings,
    accessibility: defaultAccessibilitySettings, pixelScaleMode: defaultPixelScaleMode };
}

export function getBrowserSettingsStorage(): SettingsStorage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function saveSettings(storage: SettingsStorage | null, settings: SettingsData): boolean {
  if (!storage) return false;
  try {
    storage.setItem(SETTINGS_STORAGE_KEY, encodeSettings(settings));
    return true;
  } catch {
    return false;
  }
}

export function loadSettings(storage: SettingsStorage | null): SettingsLoadResult {
  if (!storage) return { settings: defaultSettings(), status: 'unavailable' };
  let raw: string | null;
  try {
    raw = storage.getItem(SETTINGS_STORAGE_KEY);
  } catch {
    return { settings: defaultSettings(), status: 'unavailable' };
  }
  if (raw === null) return { settings: defaultSettings(), status: 'defaults' };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { settings: defaultSettings(), status: 'invalid' };
  }
  const decoded = decodeSettings(parsed);
  if (!decoded.ok) return { settings: defaultSettings(), status: 'invalid' };
  if (!decoded.migrated) return { settings: decoded.settings, status: 'loaded' };
  return {
    settings: decoded.settings,
    status: saveSettings(storage, decoded.settings) ? 'migrated' : 'save-error',
  };
}
