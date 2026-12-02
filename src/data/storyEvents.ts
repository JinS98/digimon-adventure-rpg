import type { RoleId } from '../domain/dialogue';
import type { StoryEvent } from '../domain/storyEvent';

export const storyEvents = {
  'friendship-contact': {
    id: 'friendship-contact',
    requiresFlags: [],
    commands: [
      { kind: 'start-dialogue', dialogueId: 'friendship-greeting', actorRoleId: 'friendship' },
      { kind: 'set-flag', flag: 'friendship-met' },
      { kind: 'move-actor', actorRoleId: 'friendship', x: 380, y: 229 },
    ],
  },
} as const satisfies Record<string, StoryEvent>;

export const eventByRole: Partial<Record<RoleId, keyof typeof storyEvents>> = {
  friendship: 'friendship-contact',
};
