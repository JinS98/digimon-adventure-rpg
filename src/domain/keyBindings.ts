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

export function isBindingMap(value: unknown): value is BindingMap {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  const actions = Object.keys(inputActions) as InputAction[];
  if (Object.keys(record).length !== actions.length) return false;

  const usedKeys = new Set<string>();
  for (const action of actions) {
    const candidate = record[action];
    const defaults = inputActions[action].bindings;
    if (!Array.isArray(candidate) || candidate.length !== defaults.length) return false;

    for (const [slot, defaultBinding] of defaults.entries()) {
      const binding: unknown = candidate[slot];
      if (!binding || typeof binding !== 'object' || Array.isArray(binding)) return false;
      const fields = binding as Record<string, unknown>;
      if (fields.device !== defaultBinding.device || Object.keys(fields).length !== 2) return false;

      if (defaultBinding.device === 'keyboard') {
        if (typeof fields.key !== 'string' || !isKeyboardKey(fields.key)) return false;
        for (const context of inputActions[action].contexts) {
          const scopedKey = `${context}:${fields.key}`;
          if (usedKeys.has(scopedKey)) return false;
          usedKeys.add(scopedKey);
        }
      }
    }
  }
  return true;
}

// Schema v3 used pointer-only aim and attacks. Preserve saved keyboard choices
// while replacing those pointer bindings with keyboard defaults on load.
export function migratePointerCombatBindings(value: unknown): BindingMap | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const legacy = value as Record<string, unknown>;
  const actions = Object.keys(inputActions) as InputAction[];
  if (Object.keys(legacy).length !== actions.length + 1
    || !actions.every((action) => Object.hasOwn(legacy, action))
    || !Object.hasOwn(legacy, 'aim')) return null;
  if (JSON.stringify(legacy.aim) !== JSON.stringify([{ device: 'pointer', motion: 'position' }])
    || JSON.stringify(legacy.basicAttack) !== JSON.stringify([{ device: 'pointer', button: 'left' }])
    || JSON.stringify(legacy.secondaryAttack) !== JSON.stringify([{ device: 'pointer', button: 'right' }])) return null;

  const migrated: Record<string, readonly InputBinding[]> = {};
  for (const action of actions) {
    if (action === 'basicAttack' || action === 'secondaryAttack') {
      migrated[action] = inputActions[action].bindings.map((binding) => ({ ...binding }));
      continue;
    }
    const bindings = legacy[action];
    if (!Array.isArray(bindings) || bindings.length !== inputActions[action].bindings.length
      || bindings.some((binding) => !binding || typeof binding !== 'object'
        || Array.isArray(binding) || Object.keys(binding).length !== 2
        || (binding as Record<string, unknown>).device !== 'keyboard'
        || typeof (binding as Record<string, unknown>).key !== 'string'
        || !isKeyboardKey((binding as Record<string, unknown>).key as string))) return null;
    migrated[action] = bindings as InputBinding[];
  }

  // Custom keys from old saves may occupy Z/X. Move only the migrated attack
  // keys to a free battle key so the rest of the player's settings survive.
  for (const action of ['basicAttack', 'secondaryAttack'] as const) {
    const key = (migrated[action][0] as { device: 'keyboard'; key: KeyboardKey }).key;
    const conflict = Object.entries(migrated).some(([otherAction, bindings]) => otherAction !== action
      && (inputActions[otherAction as InputAction].contexts as readonly string[]).includes('battle')
      && bindings.some((binding) => binding.device === 'keyboard' && binding.key === key));
    if (conflict) {
      const replacement = keyboardKeys.find((candidate) => !Object.entries(migrated).some(([otherAction, bindings]) =>
        (inputActions[otherAction as InputAction].contexts as readonly string[]).includes('battle')
        && otherAction !== action && bindings.some((binding) => binding.device === 'keyboard' && binding.key === candidate)));
      if (!replacement) return null;
      migrated[action] = [{ device: 'keyboard', key: replacement }];
    }
  }
  return isBindingMap(migrated) ? migrated as BindingMap : null;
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
