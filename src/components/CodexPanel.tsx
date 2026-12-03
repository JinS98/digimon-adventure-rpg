import { useState } from 'react';
import { codexEntries } from '../data/codexEntries';
import type { ProgressData } from '../domain/progressData';

const kindLabels = { partner: '파트너', evolution: '진화', enemy: '적' } as const;

export function CodexPanel({ progress, embedded = false }: { progress: ProgressData; embedded?: boolean }) {
  const [open, setOpen] = useState(false);
  const discovered = new Set(progress.discoveredDigimonIds);
  return <section className="codex-panel" aria-label="디지몬 도감">
    {!embedded && <button type="button" aria-expanded={open} aria-controls="codex-contents"
      onClick={() => setOpen((current) => !current)}>{open ? '도감 닫기' : '도감 열기'}</button>
    }
    {(embedded || open) && <div id="codex-contents"><h2>디지몬 도감</h2>
      <p>발견 {codexEntries.filter((entry) => discovered.has(entry.id)).length}/{codexEntries.length}</p>
      <ol>{codexEntries.map((entry) => <li key={entry.id}>
        {discovered.has(entry.id) ? `${entry.label} · ${kindLabels[entry.kind]}` : '??? · 미발견'}
      </li>)}</ol>
    </div>}
  </section>;
}
