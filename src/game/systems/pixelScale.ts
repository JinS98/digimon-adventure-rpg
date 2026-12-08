import type Phaser from 'phaser';
import type { PixelScaleMode } from '../../domain/settingsData';

export const LOGICAL_WIDTH = 640;
export const LOGICAL_HEIGHT = 360;

export function calculatePixelZoom(containerWidth: number, containerHeight: number,
  mode: PixelScaleMode = 'auto'): number {
  if (!Number.isFinite(containerWidth) || !Number.isFinite(containerHeight) || containerWidth <= 0 || containerHeight <= 0) {
    return 1;
  }
  const fit = Math.min(containerWidth / LOGICAL_WIDTH, containerHeight / LOGICAL_HEIGHT);
  if (mode === 'fit') return fit;
  if (mode === 'auto') return fit >= 1 ? Math.floor(fit) : fit;
  const requested = mode === '1x' ? 1 : mode === '2x' ? 2 : 3;
  return Math.min(requested, fit);
}

export function applyPixelScale(game: Phaser.Game, container: HTMLElement, mode: PixelScaleMode): number {
  const bounds = container.getBoundingClientRect();
  const zoom = calculatePixelZoom(bounds.width, bounds.height, mode);
  if (game.scale.zoom !== zoom) game.scale.setZoom(zoom);
  return zoom;
}

export function observePixelScale(game: Phaser.Game, container: HTMLElement,
  getMode: () => PixelScaleMode = () => 'auto'): () => void {
  let disposed = false;
  const update = () => {
    if (disposed || !game.isBooted) return;
    applyPixelScale(game, container, getMode());
  };

  // Phaser emits this event after ScaleManager has completed boot.
  game.events.once('ready', update);
  if (game.isBooted) update();

  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
  if (observer) observer.observe(container);
  else window.addEventListener('resize', update);

  return () => {
    disposed = true;
    observer?.disconnect();
    if (!observer) window.removeEventListener('resize', update);
    game.events.off('ready', update);
  };
}
