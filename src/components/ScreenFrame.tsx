import type { ReactNode } from 'react';

export function ScreenFrame({ kind, children }: { kind: 'menu' | 'game'; children: ReactNode }) {
  return <main className={`screen-frame screen-frame--${kind}`}>{children}</main>;
}
