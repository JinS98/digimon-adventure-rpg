import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const sampleSpecs = [
  { file: 'samples/grass-tile-32.svg', width: 32, height: 32, maxColors: 6 },
  { file: 'samples/explorer-48x64.svg', width: 48, height: 64, maxColors: 12 },
];

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]));
}

export function validatePixelSvg(source, spec) {
  const issues = [];
  const root = source.match(/<svg\b[^>]*>/);
  if (!root) return ['SVG 루트가 없습니다.'];
  const rootAttributes = attributes(root[0]);
  if (Number(rootAttributes.width) !== spec.width || Number(rootAttributes.height) !== spec.height) {
    issues.push(`크기는 ${spec.width}×${spec.height}여야 합니다.`);
  }
  if (rootAttributes.viewBox !== `0 0 ${spec.width} ${spec.height}`) issues.push('viewBox가 논리 크기와 다릅니다.');
  if (rootAttributes['shape-rendering'] !== 'crispEdges') issues.push('픽셀 경계 렌더링이 설정되지 않았습니다.');

  const tags = [...source.matchAll(/<\/?([a-zA-Z][\w:-]*)\b/g)].map((match) => match[1]);
  if (tags.some((tag) => !['svg', 'title', 'rect'].includes(tag))) issues.push('허용되지 않은 SVG 요소가 있습니다.');

  const rectangles = [...source.matchAll(/<rect\b[^>]*\/>/g)].map((match) => attributes(match[0]));
  if (rectangles.length === 0) issues.push('픽셀 사각형이 없습니다.');
  const colors = new Set();
  for (const rect of rectangles) {
    const values = ['x', 'y', 'width', 'height'].map((field) => Number(rect[field]));
    const [x, y, width, height] = values;
    if (values.some((value) => !Number.isInteger(value)) || x < 0 || y < 0 || width <= 0 || height <= 0 ||
      x + width > spec.width || y + height > spec.height) {
      issues.push('사각형 좌표가 정수 격자나 캔버스 범위를 벗어났습니다.');
    }
    if (!/^#[0-9a-fA-F]{6}$/.test(rect.fill ?? '')) issues.push('색상은 6자리 RGB 값이어야 합니다.');
    else colors.add(rect.fill.toLowerCase());
  }
  if (colors.size > spec.maxColors) issues.push(`팔레트가 ${spec.maxColors}색을 초과했습니다.`);
  return [...new Set(issues)];
}

export function checkSamples() {
  const licenses = readFileSync(resolve(projectRoot, 'public/assets/licenses.csv'), 'utf8');
  const issues = [];
  for (const spec of sampleSpecs) {
    const source = readFileSync(resolve(projectRoot, 'public/assets', spec.file), 'utf8');
    issues.push(...validatePixelSvg(source, spec).map((issue) => `${spec.file}: ${issue}`));
    if (!licenses.split(/\r?\n/).some((line) => line.startsWith(`${spec.file},created-for-project,all-rights-reserved,`))) {
      issues.push(`${spec.file}: 라이선스 기록이 없습니다.`);
    }
  }
  return issues;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const issues = checkSamples();
  if (issues.length) {
    for (const issue of issues) console.error(issue);
    process.exitCode = 1;
  } else {
    console.log(`${sampleSpecs.length}개 임시 아트 샘플의 규격과 라이선스 기록을 확인했습니다.`);
  }
}
