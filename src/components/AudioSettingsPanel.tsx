import { useState } from 'react';
import { useSettings } from '../state/settings';

export function AudioSettingsPanel() {
  const audio = useSettings((state) => state.audio);
  const setAudioVolume = useSettings((state) => state.setAudioVolume);
  const setAudioMuted = useSettings((state) => state.setAudioMuted);
  const [previewError, setPreviewError] = useState(false);
  const preview = async () => {
    try {
      const context = new AudioContext();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = 440;
      gain.gain.value = audio.volume * 0.2;
      oscillator.connect(gain).connect(context.destination);
      oscillator.onended = () => { void context.close(); };
      oscillator.start();
      oscillator.stop(context.currentTime + 0.15);
      setPreviewError(false);
    } catch { setPreviewError(true); }
  };
  return <fieldset className="audio-settings"><legend>오디오 설정</legend>
    <label>소리 크기 {Math.round(audio.volume * 100)}%
      <input type="range" min="0" max="100" value={Math.round(audio.volume * 100)}
        onChange={(event) => setAudioVolume(Number(event.currentTarget.value) / 100)} />
    </label>
    <label><input type="checkbox" checked={audio.muted}
      onChange={(event) => setAudioMuted(event.currentTarget.checked)} /> 음소거</label>
    <button type="button" disabled={audio.muted || audio.volume === 0} onClick={() => void preview()}>
      소리 미리 듣기</button>
    {previewError && <p role="alert">이 브라우저에서 소리를 재생할 수 없습니다.</p>}
    <p>현재 효과음은 미리 듣기 소리만 제공됩니다.</p>
  </fieldset>;
}
