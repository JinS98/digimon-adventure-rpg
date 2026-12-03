export function TitleScreen({ onStart }: { onStart: () => void }) {
  return <section aria-label="타이틀 화면" className="title-screen">
    <p className="title-screen-kicker">PIXEL ACTION RPG · PROTOTYPE</p>
    <h1>Digital Adventure RPG</h1>
    <p>디지털 월드로 향하는 첫 걸음</p>
    <button className="primary-action" type="button" onClick={onStart}>게임 시작</button>
    <small>타이틀 배경과 캐릭터 아트는 제작 전입니다.</small>
  </section>;
}
