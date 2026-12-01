import {
  inputActions,
  keyboardKeys,
  type InputAction,
  type InputBinding,
  type KeyboardKey,
} from './inputActions';

export type BindingMap = { [Action in InputAction]: readonly InputBinding[] };

export type RebindResult =
  | { readonly ok: true; readonly bindings: BindingMap }
  | { readonly ok: false; readonly reason: 'invalid-key' | 'invalid-slot' | 'conflict'; readonly conflictWith?: InputAction };

export function createDefaultBindings(): BindingMap {
  return Object.fromEntries(Object.entries(inputActions).map(([action, definition]) => [
    action,
    definition.bindings.map((binding) => ({ ...binding })),
  ])) as unknown as BindingMap;
}

export function isKeyboardKey(value: string): value is KeyboardKey {
  return (keyboardKeys as readonly string[]).includes(value);
}

export function rebindKeyboard(
  current: BindingMap,
  action: InputAction,
  slot: number,
  key: string,
): RebindResult {
  if (!isKeyboardKey(key)) return { ok: false, reason: 'invalid-key' };
  const previous = current[action][slot];
  if (!previous || previous.device !== 'keyboard') return { ok: false, reason: 'invalid-slot' };
  if (previous.key === key) return { ok: true, bindings: current };

  for (const [otherAction, otherBindings] of Object.entries(current) as [InputAction, readonly InputBinding[]][]) {
    const sameContext = inputActions[action].contexts.some((context) =>
      (inputActions[otherAction].contexts as readonly string[]).includes(context),
    );
    if (!sameContext) continue;
    if (otherBindings.some((binding, otherSlot) =>
      binding.device === 'keyboard' && binding.key === key && (otherAction !== action || otherSlot !== slot)
    )) {
      return { ok: false, reason: 'conflict', conflictWith: otherAction };
    }
  }

  return {
    ok: true,
    bindings: {
      ...current,
      [action]: current[action].map((binding, index) => index === slot ? { device: 'keyboard', key } : binding),
    },
  };
}
