import { describe, expect, it } from 'vitest';
import { inputActions } from './inputActions';
import { createDefaultBindings, rebindKeyboard } from './keyBindings';

describe('keyboard rebinding', () => {
  it('updates one slot without mutating defaults or the previous map', () => {
    const before = createDefaultBindings();
    const result = rebindKeyboard(before, 'moveRight', 0, 'H');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.bindings.moveRight).toEqual([
      { device: 'keyboard', key: 'H' },
      { device: 'keyboard', key: 'RIGHT' },
    ]);
    expect(before.moveRight[0]).toEqual({ device: 'keyboard', key: 'D' });
    expect(inputActions.moveRight.bindings[0]).toEqual({ device: 'keyboard', key: 'D' });
    expect(result.bindings.moveLeft).toBe(before.moveLeft);
  });

  it('rejects keys used by another action or alias in the same context', () => {
    const bindings = createDefaultBindings();
    expect(rebindKeyboard(bindings, 'moveRight', 0, 'W')).toEqual({
      ok: false, reason: 'conflict', conflictWith: 'moveUp',
    });
    expect(rebindKeyboard(bindings, 'moveUp', 0, 'UP')).toEqual({
      ok: false, reason: 'conflict', conflictWith: 'moveUp',
    });
    expect(rebindKeyboard(bindings, 'pause', 0, 'Q')).toEqual({
      ok: false, reason: 'conflict', conflictWith: 'skillOne',
    });
  });

  it('allows key reuse across disjoint world and battle contexts', () => {
    const result = rebindKeyboard(createDefaultBindings(), 'skillOne', 0, 'T');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.bindings.skillOne).toEqual([{ device: 'keyboard', key: 'T' }]);
  });

  it('rejects unsupported keys and slots, and leaves an unchanged binding alone', () => {
    const bindings = createDefaultBindings();
    expect(rebindKeyboard(bindings, 'moveRight', 0, 'NOT_A_KEY')).toEqual({ ok: false, reason: 'invalid-key' });
    expect(rebindKeyboard(bindings, 'moveRight', 7, 'H')).toEqual({ ok: false, reason: 'invalid-slot' });
    expect(rebindKeyboard(bindings, 'basicAttack', 1, 'H')).toEqual({ ok: false, reason: 'invalid-slot' });
    expect(rebindKeyboard(bindings, 'moveRight', 0, 'D')).toEqual({ ok: true, bindings });
  });
});
