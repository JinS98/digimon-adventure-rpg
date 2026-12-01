import { describe, expect, it } from 'vitest';
import { checkSamples, validatePixelSvg } from './art-sample-check.mjs';

describe('temporary art sample review', () => {
  it('checks the actual sample dimensions, pixel grid, palette, and licenses', () => {
    expect(checkSamples()).toEqual([]);
  });

  it('rejects a sample with a fractional or out-of-bounds pixel', () => {
    const bad = '<svg width="32" height="32" viewBox="0 0 32 32" shape-rendering="crispEdges"><rect x="31.5" y="0" width="2" height="2" fill="#ffffff"/></svg>';
    expect(validatePixelSvg(bad, { width: 32, height: 32, maxColors: 6 })).toContain(
      '사각형 좌표가 정수 격자나 캔버스 범위를 벗어났습니다.',
    );
  });

  it('rejects an invalid size and a non-pixel element', () => {
    const bad = '<svg width="31" height="32" viewBox="0 0 31 32"><circle cx="8" cy="8" r="3"/></svg>';
    const issues = validatePixelSvg(bad, { width: 32, height: 32, maxColors: 6 });
    expect(issues).toContain('크기는 32×32여야 합니다.');
    expect(issues).toContain('허용되지 않은 SVG 요소가 있습니다.');
  });
});
