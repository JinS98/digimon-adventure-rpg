import type Phaser from 'phaser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { calculatePixelZoom, LOGICAL_HEIGHT, LOGICAL_WIDTH, observePixelScale } from './pixelScale';

afterEach(() => vi.unstubAllGlobals());

describe('pixel display scale', () => {
  it('keeps a 640×360 logical canvas at the largest fitting integer zoom', () => {
    expect([LOGICAL_WIDTH, LOGICAL_HEIGHT]).toEqual([640, 360]);
    expect(calculatePixelZoom(640, 360)).toBe(1);
    expect(calculatePixelZoom(1000, 562.5)).toBe(1);
    expect(calculatePixelZoom(1280, 720)).toBe(2);
    expect(calculatePixelZoom(1920, 720)).toBe(2);
  });

  it('fits smaller screens and falls back safely before layout has dimensions', () => {
    expect(calculatePixelZoom(320, 180)).toBe(0.5);
    expect(calculatePixelZoom(640, 180)).toBe(0.5);
    expect(calculatePixelZoom(0, 0)).toBe(1);
    expect(calculatePixelZoom(Number.NaN, 360)).toBe(1);
  });

  it('supports integer presets and a fit-to-window mode without clipping', () => {
    expect(calculatePixelZoom(1920, 1080, '3x')).toBe(3);
    expect(calculatePixelZoom(1280, 720, '2x')).toBe(2);
    expect(calculatePixelZoom(1280, 720, '1x')).toBe(1);
    expect(calculatePixelZoom(1024, 768, '3x')).toBeCloseTo(1.6);
    expect(calculatePixelZoom(1024, 768, 'fit')).toBeCloseTo(1.6);
    expect(calculatePixelZoom(1280, 720, 'fit')).toBe(2);
  });

  it('updates only after boot and disconnects its resize observer on cleanup', () => {
    let onResize: (() => void) | undefined;
    let onReady: (() => void) | undefined;
    const observe = vi.fn();
    const disconnect = vi.fn();
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback: () => void) { onResize = callback; }
      observe = observe;
      disconnect = disconnect;
    });

    let width = 640;
    let height = 720;
    const container = { getBoundingClientRect: () => ({ width, height }) } as HTMLElement;
    const setZoom = vi.fn((zoom: number) => { game.scale.zoom = zoom; });
    const events = {
      once: vi.fn((_event: string, listener: () => void) => { onReady = listener; }),
      off: vi.fn(),
    };
    const game = { isBooted: false, scale: { zoom: 1, setZoom }, events };

    const stop = observePixelScale(game as unknown as Phaser.Game, container);
    expect(observe).toHaveBeenCalledWith(container);
    onResize?.();
    expect(setZoom).not.toHaveBeenCalled();

    game.isBooted = true;
    width = 1280;
    onReady?.();
    expect(setZoom).toHaveBeenCalledExactlyOnceWith(2);
    onResize?.();
    expect(setZoom).toHaveBeenCalledTimes(1);

    stop();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(events.off).toHaveBeenCalledWith('ready', onReady);
    width = 1920;
    height = 1080;
    onResize?.();
    expect(setZoom).toHaveBeenCalledTimes(1);
  });
});
