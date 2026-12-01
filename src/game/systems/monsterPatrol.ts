export type MonsterPatrol = { x: number; minX: number; maxX: number; speed: number; direction: 1 | -1 };

export function updateMonsterPatrol(patrol: MonsterPatrol, delta: number): void {
  const distance = patrol.speed * Math.min(Math.max(delta, 0), 50) / 1000;
  const nextX = patrol.x + patrol.direction * distance;
  if (nextX >= patrol.maxX) {
    patrol.x = patrol.maxX;
    patrol.direction = -1;
  } else if (nextX <= patrol.minX) {
    patrol.x = patrol.minX;
    patrol.direction = 1;
  } else {
    patrol.x = nextX;
  }
}
