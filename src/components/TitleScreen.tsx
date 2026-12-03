export function TitleScreen({ onNewGame, onContinue }: { onNewGame: () => void; onContinue: () => void }) {
  return <section aria-label="타이틀 화면" className="title-screen">
    <p className="title-screen-kicker">PIXEL ACTION RPG · PROTOTYPE</p>
    <h1>Digital Adventure RPG</h1>
    <p>디지털 월드로 향하는 첫 걸음</p>
    <div className="title-actions">
      <button className="primary-action" type="button" onClick={onNewGame}>새 게임</button>
      <button type="button" onClick={onContinue}>이어하기</button>
    </div>
    <small>타이틀 배경과 캐릭터 아트는 제작 전입니다.</small>
  </section>;
}
