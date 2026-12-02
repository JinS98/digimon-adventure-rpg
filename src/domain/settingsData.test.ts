import { describe, expect, it } from 'vitest';
import { createDefaultBindings } from './keyBindings';
import { decodeSettings, encodeSettings, defaultAudioSettings, defaultAccessibilitySettings,
  SETTINGS_SCHEMA_VERSION } from './settingsData';

describe('versioned settings data', () => {
  it('accepts a complete current settings record', () => {
    const settings = { difficulty: 'hard' as const, bindings: createDefaultBindings(),
      audio: defaultAudioSettings, accessibility: defaultAccessibilitySettings };
    expect(decodeSettings(JSON.parse(encodeSettings(settings)))).toEqual({
      ok: true, settings, migrated: false,
    });
    expect(JSON.parse(encodeSettings(settings)).schemaVersion).toBe(SETTINGS_SCHEMA_VERSION);
  });

  it('migrates a version zero difficulty record to default bindings', () => {
    expect(decodeSettings({ schemaVersion: 0, difficulty: 'easy' })).toEqual({
      ok: true,
      settings: { difficulty: 'easy', bindings: createDefaultBindings(), audio: defaultAudioSettings,
        accessibility: defaultAccessibilitySettings },
      migrated: true,
    });
  });

  it('rejects invalid IDs, incomplete bindings, and conflicting keys', () => {
    const bindings = createDefaultBindings();
    expect(decodeSettings({ schemaVersion: 1, difficulty: '__proto__', bindings }).ok).toBe(false);
    expect(decodeSettings({ schemaVersion: 1, difficulty: 'normal', bindings: { moveUp: bindings.moveUp } }).ok).toBe(false);
    expect(decodeSettings({
      schemaVersion: 1,
      difficulty: 'normal',
      bindings: { ...bindings, moveRight: [{ device: 'keyboard', key: 'W' }, bindings.moveRight[1]] },
    }).ok).toBe(false);
    expect(decodeSettings({
      schemaVersion: 1,
      difficulty: 'normal',
      bindings: { ...bindings, aim: [{ device: 'pointer', motion: 'unknown' }] },
    }).ok).toBe(false);
    expect(decodeSettings({ schemaVersion: 0, difficulty: 'unknown' }).ok).toBe(false);
    expect(decodeSettings({ schemaVersion: 2, difficulty: 'normal', bindings,
      audio: { volume: 2, muted: false } }).ok).toBe(false);
    expect(decodeSettings({ schemaVersion: 3, difficulty: 'normal', bindings,
      audio: defaultAudioSettings, accessibility: { largeText: 'yes', highContrast: false } }).ok).toBe(false);
    expect(decodeSettings({ schemaVersion: 99, difficulty: 'normal', bindings })).toEqual({
      ok: false, reason: 'unsupported-version',
    });
  });
});
