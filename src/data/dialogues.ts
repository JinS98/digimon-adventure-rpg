import type { RoleId } from '../domain/dialogue';

export type ExpressionId = 'neutral' | 'curious' | 'cheerful';

export type DialogueLine = {
  id: string;
  speakerRoleId: RoleId;
  text: string;
  expression?: ExpressionId;
  requiresFlags?: readonly string[];
  playerRoleId?: RoleId;
  excludePlayerRoleId?: RoleId;
};

export type Dialogue = { id: string; lines: readonly DialogueLine[] };

// Original placeholder dialogue for the field prototype; no anime script is reproduced.
export const dialogues = {
  'friendship-greeting': {
    id: 'friendship-greeting',
    lines: [
      { id: 'greeting-npc', speakerRoleId: 'friendship', expression: 'curious',
        excludePlayerRoleId: 'friendship', text: '{{player.name}}, 이 길의 흔적을 함께 살펴보자.' },
      { id: 'greeting-player', speakerRoleId: 'friendship', expression: 'curious',
        playerRoleId: 'friendship', text: '내가 앞장서서 이 길의 흔적을 살펴볼게.' },
      { id: 'partner', speakerRoleId: 'friendship', expression: 'neutral', text: '{{player.partner}}도 주변을 살펴봐 줘.' },
      { id: 'return', speakerRoleId: 'friendship', expression: 'cheerful', text: '다시 만나서 반가워.', requiresFlags: ['roamer-defeated'] },
    ],
  },
} as const satisfies Record<string, Dialogue>;
