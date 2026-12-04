import { writeFileSync } from 'node:fs';

const rate = 22050;
const duration = 1.05;
const count = Math.round(rate * duration);
const pcm = Buffer.alloc(count * 2);
const tones = [392, 523.25, 659.25, 880];
for (let i = 0; i < count; i++) {
  const t = i / rate;
  const step = Math.min(3, Math.floor(t / 0.23));
  const local = t - step * 0.23;
  const attack = Math.min(1, local / 0.025);
  const decay = Math.exp(-local * 4.5);
  const end = Math.min(1, (duration - t) / 0.12);
  const frequency = tones[step];
  const wave = Math.sin(2 * Math.PI * frequency * t)
    + 0.24 * Math.sin(2 * Math.PI * frequency * 2 * t);
  const sparkle = 0.12 * Math.sin(2 * Math.PI * (frequency * 3 + 80 * t) * t);
  const value = Math.max(-1, Math.min(1, (wave + sparkle) * attack * decay * end * 0.22));
  pcm.writeInt16LE(Math.round(value * 32767), i * 2);
}
const header = Buffer.alloc(44);
header.write('RIFF', 0);
header.writeUInt32LE(36 + pcm.length, 4);
header.write('WAVEfmt ', 8);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(1, 22);
header.writeUInt32LE(rate, 24);
header.writeUInt32LE(rate * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write('data', 36);
header.writeUInt32LE(pcm.length, 40);
writeFileSync('public/assets/audio/evolution-courage.wav', Buffer.concat([header, pcm]));
