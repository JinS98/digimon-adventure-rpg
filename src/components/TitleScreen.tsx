export function TitleScreen({ onStart }: { onStart: () => void }) {
  return <section aria-label="타이틀 화면" className="title-screen">
    <h1>Digital Adventure RPG</h1>
    <p>디지털 월드 탐험 시제품</p>
    <button type="button" onClick={onStart}>게임 시작</button>
  </section>;
}
