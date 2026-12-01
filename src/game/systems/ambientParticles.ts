export type AmbientParticle = {
  originX: number;
  originY: number;
  age: number;
  x: number;
  y: number;
};

export function updateAmbientParticles(particles: AmbientParticle[], delta: number): void {
  const elapsed = Math.min(Math.max(delta, 0), 50);
  for (const particle of particles) {
    particle.age = (particle.age + elapsed) % 2000;
    particle.x = particle.originX + Math.sin(particle.age / 320) * 3;
    particle.y = particle.originY - particle.age / 500;
  }
}
