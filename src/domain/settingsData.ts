import { isDifficulty, type Difficulty } from './difficulty';
import { createDefaultBindings, isBindingMap, migratePointerCombatBindings, type BindingMap } from './keyBindings';

export const SETTINGS_SCHEMA_VERSION = 5;

export type PixelScaleMode = 'auto' | 'fit' | '1x' | '2x' | '3x';
export const defaultPixelScaleMode: PixelScaleMode = 'auto';
export function isPixelScaleMode(value: unknown): value is PixelScaleMode {
  return value === 'auto' || value === 'fit' || value === '1x' || value === '2x' || value === '3x';
}

export type AudioSettings = { readonly volume: number; readonly muted: boolean };
export const defaultAudioSettings: AudioSettings = { volume: 0.5, muted: false };
export type AccessibilitySettings = { readonly largeText: boolean; readonly highContrast: boolean };
export const defaultAccessibilitySettings: AccessibilitySettings = { largeText: false, highContrast: false };
export function isAccessibilitySettings(value: unknown): value is AccessibilitySettings {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const settings = value as Record<string, unknown>;
  return typeof settings.largeText === 'boolean' && typeof settings.highContrast === 'boolean';
}
export function isAudioSettings(value: unknown): value is AudioSettings {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const audio = value as Record<string, unknown>;
  return typeof audio.volume === 'number' && Number.isFinite(audio.volume)
    && audio.volume >= 0 && audio.volume <= 1 && typeof audio.muted === 'boolean';
}

export type SettingsData = {
  readonly difficulty: Difficulty;
  readonly bindings: BindingMap;
  readonly audio: AudioSettings;
  readonly accessibility: AccessibilitySettings;
  readonly pixelScaleMode: PixelScaleMode;
};

type DecodeResult =
  | { readonly ok: true; readonly settings: SettingsData; readonly migrated: boolean }
  | { readonly ok: false; readonly reason: 'invalid' | 'unsupported-version' };

export function decodeSettings(value: unknown): DecodeResult {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { ok: false, reason: 'invalid' };
  const record = value as Record<string, unknown>;
  if (record.schemaVersion === 0) {
    if (typeof record.difficulty !== 'string' || !isDifficulty(record.difficulty)) {
      return { ok: false, reason: 'invalid' };
    }
    return {
      ok: true,
      settings: { difficulty: record.difficulty, bindings: createDefaultBindings(), audio: defaultAudioSettings,
        accessibility: defaultAccessibilitySettings, pixelScaleMode: defaultPixelScaleMode },
      migrated: true,
    };
  }
  if (record.schemaVersion !== 1 && record.schemaVersion !== 2
    && record.schemaVersion !== 3 && record.schemaVersion !== 4
    && record.schemaVersion !== SETTINGS_SCHEMA_VERSION) {
    return { ok: false, reason: 'unsupported-version' };
  }
  const bindings = isBindingMap(record.bindings) ? record.bindings : migratePointerCombatBindings(record.bindings);
  if (typeof record.difficulty !== 'string' || !isDifficulty(record.difficulty) || !bindings) {
    return { ok: false, reason: 'invalid' };
  }
  if (record.schemaVersion === 1) return { ok: true,
    settings: { difficulty: record.difficulty, bindings, audio: defaultAudioSettings,
      accessibility: defaultAccessibilitySettings, pixelScaleMode: defaultPixelScaleMode }, migrated: true };
  if (!isAudioSettings(record.audio)) return { ok: false, reason: 'invalid' };
  if (record.schemaVersion === 2) return { ok: true,
    settings: { difficulty: record.difficulty, bindings, audio: record.audio,
      accessibility: defaultAccessibilitySettings, pixelScaleMode: defaultPixelScaleMode }, migrated: true };
  if (!isAccessibilitySettings(record.accessibility)) return { ok: false, reason: 'invalid' };
  if (record.schemaVersion < SETTINGS_SCHEMA_VERSION) return { ok: true, settings: { difficulty: record.difficulty,
    bindings, audio: record.audio, accessibility: record.accessibility,
    pixelScaleMode: defaultPixelScaleMode }, migrated: true };
  if (!isPixelScaleMode(record.pixelScaleMode)) return { ok: false, reason: 'invalid' };
  return { ok: true, settings: { difficulty: record.difficulty, bindings,
    audio: record.audio, accessibility: record.accessibility,
    pixelScaleMode: record.pixelScaleMode }, migrated: false };
}

export function encodeSettings(settings: SettingsData): string {
  return JSON.stringify({ schemaVersion: SETTINGS_SCHEMA_VERSION, ...settings });
}
