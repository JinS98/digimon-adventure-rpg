import { describe, expect, it } from 'vitest';
import { createDefaultBindings } from './keyBindings';
import { decodeSettings, encodeSettings, defaultAudioSettings, defaultAccessibilitySettings,
  defaultPixelScaleMode, SETTINGS_SCHEMA_VERSION } from './settingsData';

describe('versioned settings data', () => {
  it('accepts a complete current settings record', () => {
    const settings = { difficulty: 'hard' as const, bindings: createDefaultBindings(),
      audio: defaultAudioSettings, accessibility: defaultAccessibilitySettings,
      pixelScaleMode: defaultPixelScaleMode };
    expect(decodeSettings(JSON.parse(encodeSettings(settings)))).toEqual({
      ok: true, settings, migrated: false,
    });
    expect(JSON.parse(encodeSettings(settings)).schemaVersion).toBe(SETTINGS_SCHEMA_VERSION);
  });

  it('migrates a version zero difficulty record to default bindings', () => {
    expect(decodeSettings({ schemaVersion: 0, difficulty: 'easy' })).toEqual({
      ok: true,
      settings: { difficulty: 'easy', bindings: createDefaultBindings(), audio: defaultAudioSettings,
        accessibility: defaultAccessibilitySettings, pixelScaleMode: defaultPixelScaleMode },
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
      bindings: { ...bindings, basicAttack: [{ device: 'pointer', button: 'left' }] },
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

  it('migrates schema v3 pointer combat controls and preserves other keyboard bindings', () => {
    const bindings = createDefaultBindings();
    const legacyBindings = { ...bindings,
      aim: [{ device: 'pointer', motion: 'position' }],
      basicAttack: [{ device: 'pointer', button: 'left' }],
      secondaryAttack: [{ device: 'pointer', button: 'right' }],
      skillOne: [{ device: 'keyboard', key: 'Z' }],
    };
    const result = decodeSettings({ schemaVersion: 3, difficulty: 'normal', bindings: legacyBindings,
      audio: defaultAudioSettings, accessibility: defaultAccessibilitySettings });
    expect(result).toMatchObject({ ok: true, migrated: true });
    if (result.ok) {
      expect(result.settings.bindings.skillOne).toEqual([{ device: 'keyboard', key: 'Z' }]);
      expect(result.settings.bindings.basicAttack[0]).toMatchObject({ device: 'keyboard' });
      expect(result.settings.bindings.secondaryAttack).toEqual([{ device: 'keyboard', key: 'X' }]);
    }
  });

  it('migrates schema v4 to automatic pixel scaling and preserves schema v5 display modes', () => {
    const v4 = { schemaVersion: 4, difficulty: 'normal', bindings: createDefaultBindings(),
      audio: defaultAudioSettings, accessibility: defaultAccessibilitySettings };
    expect(decodeSettings(v4)).toMatchObject({ ok: true, migrated: true,
      settings: { pixelScaleMode: defaultPixelScaleMode } });
    const settings = { difficulty: 'normal' as const, bindings: createDefaultBindings(),
      audio: defaultAudioSettings, accessibility: defaultAccessibilitySettings, pixelScaleMode: '2x' as const };
    expect(decodeSettings(JSON.parse(encodeSettings(settings)))).toEqual({
      ok: true, settings, migrated: false,
    });
    expect(decodeSettings({ ...JSON.parse(encodeSettings(settings)), pixelScaleMode: 'invalid' }).ok).toBe(false);
  });
});
