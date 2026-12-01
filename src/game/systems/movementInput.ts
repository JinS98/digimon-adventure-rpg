import Phaser from 'phaser';
import { inputActions, type MovementAction } from '../../domain/inputActions';

export type MovementInput = {
  isDown(action: MovementAction): boolean;
};

export function createMovementInput(keyboard: Phaser.Input.Keyboard.KeyboardPlugin | null): MovementInput | null {
  if (!keyboard) return null;

  const bind = (action: MovementAction) => inputActions[action].bindings.map(
    (binding) => keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[binding.key]),
  );
  const keys: Record<MovementAction, Phaser.Input.Keyboard.Key[]> = {
    moveUp: bind('moveUp'),
    moveDown: bind('moveDown'),
    moveLeft: bind('moveLeft'),
    moveRight: bind('moveRight'),
  };

  return {
    isDown: (action) => keys[action].some((key) => key.isDown),
  };
}
