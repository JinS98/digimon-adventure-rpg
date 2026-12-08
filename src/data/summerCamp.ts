import { roleTeams, type PartnerId } from '../domain/characterResolver';
import type { StoryFlagId } from './storyFlags';
import type { dialogues } from './dialogues';

type DialogueId = keyof typeof dialogues;
type CampBeat = {
  id: string;
  objective: string;
  dialogueId: DialogueId;
  completionFlag: StoryFlagId;
};

// Story order follows the official episode summary; all dialogue is original placeholder text.
export const summerCampQuest = {
  id: 'summer-camp',
  chapterId: 'prologue',
  entryFlags: [] as StoryFlagId[],
  beats: [
    { id: 'unexpected-snow', objective: '대화창에서 다음을 눌러 한여름 눈 장면을 확인한다',
      dialogueId: 'summer-camp-snow', completionFlag: 'camp-snow-seen' },
    { id: 'sky-light', objective: '북쪽 길의 빛까지 이동한 뒤 상호작용 키로 조사한다',
      dialogueId: 'summer-camp-aurora', completionFlag: 'camp-light-seen' },
    { id: 'crossing', objective: '빛의 틈 중심까지 이동한 뒤 상호작용 키를 눌러 넘어간다',
      dialogueId: 'summer-camp-crossing', completionFlag: 'camp-party-arrived' },
  ] as const satisfies readonly CampBeat[],
  completionFlag: 'camp-party-arrived' as StoryFlagId,
  nextEventId: 'first-encounter',
} as const;

export const firstArrivalBeat = {
  id: 'first-arrival', objective: '낯선 숲길에서 파트너와 일행을 확인한다',
  dialogueId: 'first-world-arrival', completionFlag: 'first-arrival-seen',
} as const satisfies CampBeat;

export const campPrologueCues = {
  'sky-light': { x: 400, y: 224, radius: 48 },
  crossing: { x: 400, y: 144, radius: 48 },
} as const;

export const lightIntroQuest = {
  id: 'light-home-intro',
  chapterId: 'prologue',
  entryFlags: [] as StoryFlagId[],
  beats: [
    { id: 'home-light', objective: '집에서 빛을 목격하고 친구들의 소식을 기다린다',
      dialogueId: 'light-home-intro', completionFlag: 'light-intro-complete' },
  ] as const satisfies readonly CampBeat[],
  completionFlag: 'light-intro-complete' as StoryFlagId,
  nextEventId: 'light-late-join',
  joinRequiresFlags: ['camp-party-arrived', 'light-intro-complete'] as const satisfies readonly StoryFlagId[],
} as const;

export function resolveSummerCampRoute(partnerId: PartnerId) {
  const playerTeam = roleTeams.find((team) => team.partnerId === partnerId);
  if (!playerTeam) throw new Error(`Unknown partner ID: ${partnerId}`);
  const campRoleIds = roleTeams.filter((team) => team.roleId !== 'light').map((team) => team.roleId);
  return playerTeam.roleId === 'light'
    ? { quest: lightIntroQuest, playerAtCamp: false, npcRoleIds: campRoleIds }
    : { quest: summerCampQuest, playerAtCamp: true,
      npcRoleIds: campRoleIds.filter((roleId) => roleId !== playerTeam.roleId) };
}
