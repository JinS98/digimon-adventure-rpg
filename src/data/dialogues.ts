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
  'summer-camp-snow': {
    id: 'summer-camp-snow',
    lines: [
      { id: 'snow-courage-npc', speakerRoleId: 'courage', excludePlayerRoleId: 'courage',
        expression: 'curious', text: '{{player.name}}, 한여름에 눈이 내리다니 이상해. 모두 가까이 모이자.' },
      { id: 'snow-player-courage', speakerRoleId: 'courage', playerRoleId: 'courage',
        expression: 'curious', text: '한여름에 눈이라니. 다들 내 근처로 모여 줘.' },
      { id: 'snow-player-friendship', speakerRoleId: 'friendship', playerRoleId: 'friendship',
        text: '발밑이 미끄러워. 서로 떨어지지 않게 살피자.' },
      { id: 'snow-player-love', speakerRoleId: 'love', playerRoleId: 'love',
        text: '놀란 사람은 없는지 먼저 확인할게.' },
      { id: 'snow-player-knowledge', speakerRoleId: 'knowledge', playerRoleId: 'knowledge',
        text: '계절과 맞지 않는 현상이야. 하늘을 더 살펴보자.' },
      { id: 'snow-player-purity', speakerRoleId: 'purity', playerRoleId: 'purity',
        text: '정말 눈이네. 그래도 혼자 움직이진 않을게.' },
      { id: 'snow-player-sincerity', speakerRoleId: 'sincerity', playerRoleId: 'sincerity',
        text: '인원부터 세자. 모두 여기 있는지 확인해야 해.' },
      { id: 'snow-player-hope', speakerRoleId: 'hope', playerRoleId: 'hope',
        text: '무서워도 함께 있으면 괜찮을 거야.' },
    ],
  },
  'summer-camp-aurora': {
    id: 'summer-camp-aurora',
    lines: [
      { id: 'aurora-knowledge', speakerRoleId: 'knowledge', excludePlayerRoleId: 'knowledge',
        expression: 'curious', text: '{{player.name}}, 눈이 멎더니 하늘에 빛이 번져. 가까이 가지 말자.' },
      { id: 'aurora-player-knowledge', speakerRoleId: 'knowledge', playerRoleId: 'knowledge',
        expression: 'curious', text: '저 빛은 평범한 오로라와 달라 보여. 거리를 유지하자.' },
      { id: 'aurora-player-other', speakerRoleId: 'courage', excludePlayerRoleId: 'knowledge',
        text: '일행과 함께 빛이 움직이는 방향을 보자.' },
    ],
  },
  'summer-camp-crossing': {
    id: 'summer-camp-crossing',
    lines: [
      { id: 'crossing-courage', speakerRoleId: 'courage', excludePlayerRoleId: 'courage',
        text: '{{player.name}}, 빛이 바로 앞까지 왔어. 손을 놓지 마.' },
      { id: 'crossing-player-courage', speakerRoleId: 'courage', playerRoleId: 'courage',
        text: '빛이 코앞이야. 다들 함께 움직여!' },
    ],
  },
  'first-world-arrival': {
    id: 'first-world-arrival',
    lines: [
      { id: 'arrival-courage-npc', speakerRoleId: 'courage', excludePlayerRoleId: 'courage',
        expression: 'curious', text: '{{player.name}}, 캠프 길이 사라졌어. 저 친구가 우리를 기다렸대.' },
      { id: 'arrival-courage-player', speakerRoleId: 'courage', playerRoleId: 'courage',
        expression: 'curious', text: '캠프가 아니야. 너는 {{player.partner}}라고? 우리를 기다렸다고?' },
      { id: 'arrival-knowledge', speakerRoleId: 'knowledge', expression: 'curious',
        text: '나무도 하늘도 낯설어. 같은 곳으로 떨어졌는지 흔적을 따라가 보자.' },
    ],
  },
  'light-home-intro': {
    id: 'light-home-intro',
    lines: [
      { id: 'light-player', speakerRoleId: 'light', playerRoleId: 'light',
        expression: 'curious', text: '캠프에 가지 못했지만, 저 빛은 나도 보여. {{player.partner}}, 함께 살펴보자.' },
      { id: 'light-name', speakerRoleId: 'light', playerRoleId: 'light',
        text: '{{player.name}}, 지금은 이곳에서 친구들의 소식을 기다리자.' },
    ],
  },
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
