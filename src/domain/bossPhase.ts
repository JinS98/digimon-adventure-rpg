export type BossPhase = 1 | 2 | 3;

export function phaseForHealth(current: number, maximum: number): BossPhase {
  if (!Number.isFinite(current) || !Number.isFinite(maximum) || maximum <= 0) throw new Error('Invalid boss health');
  const ratio = current / maximum;
  if (ratio <= 0.4) return 3;
  if (ratio <= 0.75) return 2;
  return 1;
}
