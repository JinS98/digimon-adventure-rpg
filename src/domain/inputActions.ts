export const keyboardKeys = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
  'ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE',
  'UP', 'DOWN', 'LEFT', 'RIGHT', 'SHIFT', 'SPACE', 'ESC',
] as const;

export type KeyboardKey = typeof keyboardKeys[number];

export type InputBinding =
  | { readonly device: 'keyboard'; readonly key: KeyboardKey }
  | { readonly device: 'pointer'; readonly button: 'left' | 'right' }
  | { readonly device: 'pointer'; readonly motion: 'position' };

type InputContext = 'world' | 'battle' | 'menu';
type InputActionDefinition = {
  readonly contexts: readonly InputContext[];
  readonly bindings: readonly InputBinding[];
};

// Stable action IDs are gameplay concepts; bindings are defaults, not saved settings.
export const inputActions = {
  moveUp: { contexts: ['world', 'battle'], bindings: [{ device: 'keyboard', key: 'W' }, { device: 'keyboard', key: 'UP' }] },
  moveDown: { contexts: ['world', 'battle'], bindings: [{ device: 'keyboard', key: 'S' }, { device: 'keyboard', key: 'DOWN' }] },
  moveLeft: { contexts: ['world', 'battle'], bindings: [{ device: 'keyboard', key: 'A' }, { device: 'keyboard', key: 'LEFT' }] },
  moveRight: { contexts: ['world', 'battle'], bindings: [{ device: 'keyboard', key: 'D' }, { device: 'keyboard', key: 'RIGHT' }] },
  run: { contexts: ['world'], bindings: [{ device: 'keyboard', key: 'SHIFT' }] },
  interact: { contexts: ['world'], bindings: [{ device: 'keyboard', key: 'T' }] },
  aim: { contexts: ['battle'], bindings: [{ device: 'pointer', motion: 'position' }] },
  basicAttack: { contexts: ['battle'], bindings: [{ device: 'pointer', button: 'left' }] },
  secondaryAttack: { contexts: ['battle'], bindings: [{ device: 'pointer', button: 'right' }] },
  skillOne: { contexts: ['battle'], bindings: [{ device: 'keyboard', key: 'Q' }] },
  skillTwo: { contexts: ['battle'], bindings: [{ device: 'keyboard', key: 'E' }] },
  skillThree: { contexts: ['battle'], bindings: [{ device: 'keyboard', key: 'R' }] },
  evolve: { contexts: ['battle'], bindings: [{ device: 'keyboard', key: 'F' }] },
  devolve: { contexts: ['battle'], bindings: [{ device: 'keyboard', key: 'G' }] },
  dodge: { contexts: ['battle'], bindings: [{ device: 'keyboard', key: 'SPACE' }] },
  inventory: { contexts: ['world'], bindings: [{ device: 'keyboard', key: 'I' }] },
  map: { contexts: ['world'], bindings: [{ device: 'keyboard', key: 'M' }] },
  pause: { contexts: ['world', 'battle', 'menu'], bindings: [{ device: 'keyboard', key: 'ESC' }] },
} as const satisfies Record<string, InputActionDefinition>;

export type InputAction = keyof typeof inputActions;
export type MovementAction = 'moveUp' | 'moveDown' | 'moveLeft' | 'moveRight';
