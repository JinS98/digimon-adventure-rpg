import { roleTeams, type PartnerId } from '../domain/characterResolver';

const labels: Record<PartnerId, { partner: string; character: string; crest: string }> = {
  agumon: { partner: '아구몬', character: '태일', crest: '용기' },
  gabumon: { partner: '파피몬', character: '매튜', crest: '우정' },
  piyomon: { partner: '피요몬', character: '소라', crest: '사랑' },
  tentomon: { partner: '텐타몬', character: '한솔', crest: '지식' },
  palmon: { partner: '팔몬', character: '미나', crest: '순수' },
  gomamon: { partner: '쉬라몬', character: '정석', crest: '성실' },
  patamon: { partner: '파닥몬', character: '리키', crest: '희망' },
  gatomon: { partner: '가트몬', character: '나리', crest: '빛' },
};

export const starterPartners = roleTeams.map((team) => ({ ...team,
  crestId: team.roleId, ...labels[team.partnerId] }));
