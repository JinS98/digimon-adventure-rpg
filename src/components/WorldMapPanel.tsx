import { useState } from 'react';
import type { ProgressData } from '../domain/progressData';
import { worldMapView } from '../domain/worldMapView';

export function WorldMapPanel({ progress }: { progress: ProgressData }) {
  const [open, setOpen] = useState(false);
  const map = worldMapView(progress);
  return <section className="world-map-panel" aria-label="월드맵">
    <button type="button" aria-expanded={open} aria-controls="world-map-contents"
      onClick={() => setOpen((current) => !current)}>{open ? '월드맵 닫기' : '월드맵 열기'}</button>
    {open && <div id="world-map-contents"><h2>월드맵</h2>
      <p>현재: {map.regions.find((region) => region.current)?.label}</p>
      <ol>{map.regions.map((region) => <li key={region.id}>
        {region.visited ? region.label : '???'} · {region.current ? '현재 위치' : region.visited ? '방문함' : '미방문'}
      </li>)}</ol>
      <p>지역 이동은 필드의 출입구를 이용하세요.</p>
    </div>}
  </section>;
}
