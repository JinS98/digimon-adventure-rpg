import { isDifficulty, type Difficulty } from './difficulty';
import { createDefaultBindings, isBindingMap, type BindingMap } from './keyBindings';

export const SETTINGS_SCHEMA_VERSION = 1;

export type SettingsData = {
  readonly difficulty: Difficulty;
  readonly bindings: BindingMap;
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
      settings: { difficulty: record.difficulty, bindings: createDefaultBindings() },
      migrated: true,
    };
  }
  if (record.schemaVersion !== SETTINGS_SCHEMA_VERSION) {
    return { ok: false, reason: 'unsupported-version' };
  }
  if (typeof record.difficulty !== 'string' || !isDifficulty(record.difficulty) || !isBindingMap(record.bindings)) {
    return { ok: false, reason: 'invalid' };
  }
  return { ok: true, settings: { difficulty: record.difficulty, bindings: record.bindings }, migrated: false };
}

export function encodeSettings(settings: SettingsData): string {
  return JSON.stringify({ schemaVersion: SETTINGS_SCHEMA_VERSION, ...settings });
}
