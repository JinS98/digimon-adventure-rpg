import { useEffect, useState } from 'react';
import type { ProgressData } from '../domain/progressData';
import { worldMapView } from '../domain/worldMapView';
import type { KeyboardKey } from '../domain/inputActions';
import { matchesKeyboardKey } from '../domain/keyboardCode';

export function WorldMapPanel({ progress, shortcutEnabled = true, shortcutKey = 'M', embedded = false }: {
  progress: ProgressData; shortcutEnabled?: boolean; shortcutKey?: KeyboardKey; embedded?: boolean;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (embedded || !shortcutEnabled || !matchesKeyboardKey(event.code, shortcutKey) || event.repeat
        || event.altKey || event.ctrlKey || event.metaKey
        || event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
      event.preventDefault();
      setOpen((current) => !current);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [embedded, shortcutEnabled, shortcutKey]);
  const map = worldMapView(progress);
  return <section className="world-map-panel" aria-label="월드맵">
    {!embedded && <button type="button" aria-expanded={open} aria-controls="world-map-contents"
      onClick={() => setOpen((current) => !current)}>{open ? '월드맵 닫기' : '월드맵 열기'} ({shortcutKey})</button>
    }
    {(embedded || open) && <div id="world-map-contents"><h2>월드맵</h2>
      <p>현재: {map.regions.find((region) => region.current)?.label}</p>
      <ol>{map.regions.map((region) => <li key={region.id}>
        {region.visited ? region.label : '???'} · {region.current ? '현재 위치' : region.visited ? '방문함' : '미방문'}
      </li>)}</ol>
      <p>지역 이동은 필드의 출입구를 이용하세요.</p>
    </div>}
  </section>;
}
