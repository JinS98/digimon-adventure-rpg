import { useEffect, useState } from 'react';
import { decodeSaveData } from '../domain/saveData';
import { getBackupSlot, listSaveSlots, openSaveDatabase } from '../storage/indexedDbSaveStorage';
import { starterPartners } from '../data/starterPartners';

export type SlotSummary = { id: number; name: string | null; partner: string | null;
  damaged: boolean; hasBackup: boolean };

export function SaveSlotSelect({ purpose, externalError, onNewGame, onLoad, onImport, onRestore, onBack }: {
  purpose: 'new' | 'continue';
  externalError: boolean;
  onNewGame: (id: number) => void; onLoad: (id: number) => void;
  onImport: (id: number) => void; onRestore: (id: number) => void; onBack: () => void;
}) {
  const [slots, setSlots] = useState<SlotSummary[] | null>(null);
  const [error, setError] = useState(false);
  const [pendingOverwrite, setPendingOverwrite] = useState<number | null>(null);
  useEffect(() => {
    let cancelled = false;
    openSaveDatabase().then(async (database) => {
      try {
        const rows = await listSaveSlots(database);
        const summaries = await Promise.all([1, 2, 3].map(async (id) => {
          const row = rows.find((entry) => entry.id === id);
          const hasBackup = Boolean(await getBackupSlot(database, id));
          if (!row) return { id, name: null, partner: null, damaged: false, hasBackup };
          let save = null;
          try { save = decodeSaveData(JSON.parse(row.payload)); } catch { /* damaged slot */ }
          return { id, name: save?.playerProfile.name ?? null,
            partner: starterPartners.find((choice) => choice.partnerId === save?.playerProfile.partnerDigimonId)?.partner ?? null,
            damaged: !save, hasBackup };
        }));
        if (!cancelled) setSlots(summaries);
      } finally { database.close(); }
    }).catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, []);
  return <section aria-label="저장 슬롯 선택">
    <h2>{purpose === 'new' ? '새 게임 · 슬롯 선택' : '이어하기 · 슬롯 선택'}</h2>
    <p>{purpose === 'new' ? '빈 슬롯을 선택하거나 기존 진행을 확인 후 덮어씁니다.'
      : '저장된 모험을 선택해 이어서 플레이합니다.'}</p>
    {error && <p role="alert">저장소를 열 수 없습니다.</p>}
    {externalError && <p role="alert">슬롯을 불러오거나 복원할 수 없습니다.</p>}
    {!error && !slots && <p>슬롯 확인 중…</p>}
    {purpose === 'continue' && slots && !slots.some((slot) => slot.name)
      && <p role="status">이어할 저장 슬롯이 없습니다.</p>}
    {slots?.map((slot) => <div className="save-slot" key={slot.id}>
      <div className="save-slot-label">
        <strong>슬롯 {slot.id}</strong>
        <span>{slot.damaged ? '손상된 데이터' : slot.name ? `${slot.name} · ${slot.partner}` : '빈 슬롯'}</span>
      </div>
      {purpose === 'new' && <button type="button" onClick={() => {
        if (slot.name || slot.damaged) setPendingOverwrite(slot.id);
        else onNewGame(slot.id);
      }}>{slot.name || slot.damaged ? '덮어쓰기' : '선택'}</button>}
      {purpose === 'continue' && slot.name && <button type="button" onClick={() => onLoad(slot.id)}>불러오기</button>}
      {purpose === 'continue' && slot.damaged && slot.hasBackup
        && <button type="button" onClick={() => onRestore(slot.id)}>백업 복원</button>}
      {pendingOverwrite === slot.id && purpose === 'new' && <div className="slot-confirm" role="group" aria-label={`슬롯 ${slot.id} 덮어쓰기 확인`}>
        <p>슬롯 {slot.id}의 현재 진행을 새 게임으로 덮어씁니다. 백업은 저장소 정책에 따라 남습니다.</p>
        <button type="button" onClick={() => { setPendingOverwrite(null); onNewGame(slot.id); }}>계속</button>
        <button type="button" onClick={() => setPendingOverwrite(null)}>취소</button>
      </div>}
    </div>)}
    {purpose === 'continue' && slots?.some((slot) => !slot.name && !slot.damaged) && (() => {
      try { return Boolean(window.localStorage.getItem('digimon-adventure-progress')); }
      catch { return false; }
    })()
      && <button type="button" onClick={() => onImport(slots.find((slot) => !slot.name && !slot.damaged)!.id)}>
        이전 진행 가져오기
      </button>}
    <button type="button" onClick={onBack}>타이틀로</button>
  </section>;
}
