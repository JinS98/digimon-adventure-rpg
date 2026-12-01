import { describe, expect, it } from 'vitest';
import { inputActions, type InputAction } from './inputActions';

describe('input action contract', () => {
  it('assigns each action a context and a usable default binding', () => {
    for (const [id, action] of Object.entries(inputActions)) {
      expect(id).toMatch(/^[a-z][a-zA-Z]*$/);
      expect(action.contexts.length).toBeGreaterThan(0);
      expect(action.bindings.length).toBeGreaterThan(0);
    }
  });

  it('shares movement actions across world and battle with keyboard aliases', () => {
    const directions: InputAction[] = ['moveUp', 'moveDown', 'moveLeft', 'moveRight'];
    for (const id of directions) {
      expect(inputActions[id].contexts).toEqual(['world', 'battle']);
      expect(inputActions[id].bindings).toHaveLength(2);
      expect(inputActions[id].bindings.every((binding) => binding.device === 'keyboard')).toBe(true);
    }
    expect(inputActions.aim.bindings).toEqual([{ device: 'pointer', motion: 'position' }]);
    expect(inputActions.basicAttack.bindings).toEqual([{ device: 'pointer', button: 'left' }]);
    expect(inputActions.secondaryAttack.bindings).toEqual([{ device: 'pointer', button: 'right' }]);
  });
});
