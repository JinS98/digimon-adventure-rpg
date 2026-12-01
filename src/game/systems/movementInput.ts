import Phaser from 'phaser';
import type { MovementAction } from '../../domain/inputActions';
import type { BindingMap } from '../../domain/keyBindings';

export type MovementInput = {
  isDown(action: MovementAction): boolean;
  dispose(): void;
};

export function createMovementInput(
  keyboard: Phaser.Input.Keyboard.KeyboardPlugin | null,
  bindings: BindingMap,
): MovementInput | null {
  if (!keyboard) return null;

  const ownedKeys = new Map<string, Phaser.Input.Keyboard.Key>();
  const bind = (action: MovementAction) => bindings[action].flatMap((binding) => {
    if (binding.device !== 'keyboard') return [];
    let key = ownedKeys.get(binding.key);
    if (!key) {
      key = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[binding.key]);
      ownedKeys.set(binding.key, key);
    }
    return [key];
  });
  const keys: Record<MovementAction, Phaser.Input.Keyboard.Key[]> = {
    moveUp: bind('moveUp'),
    moveDown: bind('moveDown'),
    moveLeft: bind('moveLeft'),
    moveRight: bind('moveRight'),
  };

  return {
    isDown: (action) => keys[action].some((key) => key.isDown),
    dispose: () => {
      for (const key of ownedKeys.values()) keyboard.removeKey(key, true, true);
      ownedKeys.clear();
    },
  };
}
