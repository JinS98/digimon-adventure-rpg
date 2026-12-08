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
    expect(inputActions.basicAttack.bindings).toEqual([{ device: 'keyboard', key: 'Z' }]);
    expect(inputActions.secondaryAttack.bindings).toEqual([{ device: 'keyboard', key: 'X' }]);
    for (const action of Object.values(inputActions)) {
      for (const binding of action.bindings) expect(binding.device).toBe('keyboard');
    }
  });
});
