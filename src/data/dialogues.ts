import type { RoleId } from '../domain/dialogue';

export type DialogueLine = {
  id: string;
  speakerRoleId: RoleId;
  text: string;
  requiresFlags?: readonly string[];
  playerRoleId?: RoleId;
};

export type Dialogue = { id: string; lines: readonly DialogueLine[] };

// Original placeholder dialogue for the field prototype; no anime script is reproduced.
export const dialogues = {
  'friendship-greeting': {
    id: 'friendship-greeting',
    lines: [
      { id: 'greeting', speakerRoleId: 'friendship', text: '{{player.name}}, 이 길의 흔적을 함께 살펴보자.' },
      { id: 'partner', speakerRoleId: 'friendship', text: '{{player.partner}}도 주변을 살펴봐 줘.' },
      { id: 'return', speakerRoleId: 'friendship', text: '다시 만나서 반가워.', requiresFlags: ['roamer-defeated'] },
    ],
  },
} as const satisfies Record<string, Dialogue>;

export const dialogueByRole: Partial<Record<RoleId, keyof typeof dialogues>> = {
  friendship: 'friendship-greeting',
};
