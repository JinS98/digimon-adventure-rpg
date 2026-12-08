import { useEffect, useState, type RefObject } from 'react';
import { calculatePixelZoom, LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../game/systems/pixelScale';
import { useSettings } from '../state/settings';

const scaleOptions = [
  { value: 'auto', label: '자동 정수 배율' },
  { value: 'fit', label: '창 크기에 맞춤' },
  { value: '1x', label: '640×360 · 1×' },
  { value: '2x', label: '1280×720 · 2×' },
  { value: '3x', label: '1920×1080 · 3×' },
] as const;

export function DisplaySettingsPanel({ screenRef, canvasHostRef }: {
  screenRef: RefObject<HTMLElement | null>;
  canvasHostRef: RefObject<HTMLDivElement | null>;
}) {
  const pixelScaleMode = useSettings((state) => state.pixelScaleMode);
  const setPixelScaleMode = useSettings((state) => state.setPixelScaleMode);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenSupported, setFullscreenSupported] = useState(false);
  const [message, setMessage] = useState('');
  const [outputSize, setOutputSize] = useState('측정 중…');

  useEffect(() => {
    const updateFullscreen = () => {
      setFullscreenSupported(document.fullscreenEnabled);
      setFullscreen(document.fullscreenElement === screenRef.current);
    };
    updateFullscreen();
    document.addEventListener('fullscreenchange', updateFullscreen);
    return () => document.removeEventListener('fullscreenchange', updateFullscreen);
  }, [screenRef]);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;
    const updateOutputSize = () => {
      const bounds = host.getBoundingClientRect();
      const zoom = calculatePixelZoom(bounds.width, bounds.height, pixelScaleMode);
      const width = Math.round(LOGICAL_WIDTH * zoom);
      const height = Math.round(LOGICAL_HEIGHT * zoom);
      setOutputSize(`${width}×${height} · ${zoom.toFixed(zoom % 1 ? 2 : 0)}×`);
    };
    updateOutputSize();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateOutputSize);
      return () => window.removeEventListener('resize', updateOutputSize);
    }
    const observer = new ResizeObserver(updateOutputSize);
    observer.observe(host);
    return () => observer.disconnect();
  }, [canvasHostRef, pixelScaleMode]);

  const toggleFullscreen = async () => {
    const screen = screenRef.current;
    if (!screen || !document.fullscreenEnabled) {
      setMessage('이 브라우저에서는 전체 화면을 사용할 수 없습니다.');
      return;
    }
    setMessage('');
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await screen.requestFullscreen();
    } catch {
      setMessage('전체 화면을 전환하지 못했습니다. 브라우저 설정을 확인해 주세요.');
    }
  };

  return <fieldset className="display-settings">
    <legend>화면</legend>
    <button type="button" onClick={() => void toggleFullscreen()} disabled={!fullscreenSupported}
      aria-pressed={fullscreen}>
      {fullscreen ? '창 모드로 돌아가기' : '전체 화면으로 전환'}
    </button>
    <label htmlFor="pixel-scale-mode">화면 출력 배율</label>
    <select id="pixel-scale-mode" value={pixelScaleMode}
      onChange={(event) => setPixelScaleMode(event.currentTarget.value as typeof pixelScaleMode)}>
      {scaleOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
    <p className="display-settings__output" role="status">현재 게임 화면: {outputSize}</p>
    <p className="display-settings__note">
      작은 창에서는 잘림을 막기 위해 선택 배율보다 낮아질 수 있습니다. 모니터 해상도는 운영체제에서 변경해 주세요.
    </p>
    {message && <p role="alert">{message}</p>}
  </fieldset>;
}
