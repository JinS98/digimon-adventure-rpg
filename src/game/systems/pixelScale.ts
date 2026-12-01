import type Phaser from 'phaser';

export const LOGICAL_WIDTH = 640;
export const LOGICAL_HEIGHT = 360;

export function calculatePixelZoom(containerWidth: number, containerHeight: number): number {
  if (!Number.isFinite(containerWidth) || !Number.isFinite(containerHeight) || containerWidth <= 0 || containerHeight <= 0) {
    return 1;
  }
  const fit = Math.min(containerWidth / LOGICAL_WIDTH, containerHeight / LOGICAL_HEIGHT);
  return fit >= 1 ? Math.floor(fit) : fit;
}

export function observePixelScale(game: Phaser.Game, container: HTMLElement): () => void {
  let disposed = false;
  const update = () => {
    if (disposed || !game.isBooted) return;
    const bounds = container.getBoundingClientRect();
    const zoom = calculatePixelZoom(bounds.width, bounds.height);
    if (game.scale.zoom !== zoom) game.scale.setZoom(zoom);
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
