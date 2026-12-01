export type Attribute = 'vaccine' | 'virus' | 'data' | 'free';

const strongAgainst: Record<Exclude<Attribute, 'free'>, Attribute> = {
  vaccine: 'virus', virus: 'data', data: 'vaccine',
};

export function attributeMultiplier(attacker: Attribute, defender: Attribute): number {
  if (attacker === 'free' || defender === 'free' || attacker === defender) return 1;
  if (strongAgainst[attacker] === defender) return 1.25;
  return 0.8;
}
