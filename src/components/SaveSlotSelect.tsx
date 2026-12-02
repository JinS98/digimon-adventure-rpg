import { useEffect, useState } from 'react';
import { decodeSaveData } from '../domain/saveData';
import { getBackupSlot, listSaveSlots, openSaveDatabase } from '../storage/indexedDbSaveStorage';

export type SlotSummary = { id: number; name: string | null; damaged: boolean; hasBackup: boolean };

export function SaveSlotSelect({ onNewGame, onLoad, onImport, onRestore, onBack }: {
  onNewGame: (id: number) => void; onLoad: (id: number) => void;
  onImport: (id: number) => void; onRestore: (id: number) => void; onBack: () => void;
}) {
  const [slots, setSlots] = useState<SlotSummary[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let cancelled = false;
    openSaveDatabase().then(async (database) => {
      try {
        const rows = await listSaveSlots(database);
        const summaries = await Promise.all([1, 2, 3].map(async (id) => {
          const row = rows.find((entry) => entry.id === id);
          const hasBackup = Boolean(await getBackupSlot(database, id));
          if (!row) return { id, name: null, damaged: false, hasBackup };
          let save = null;
          try { save = decodeSaveData(JSON.parse(row.payload)); } catch { /* damaged slot */ }
          return { id, name: save?.playerProfile.name ?? null, damaged: !save, hasBackup };
        }));
        if (!cancelled) setSlots(summaries);
      } finally { database.close(); }
    }).catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, []);
  return <section aria-label="저장 슬롯 선택">
    <h2>저장 슬롯</h2>
    {error && <p role="alert">저장소를 열 수 없습니다.</p>}
    {!error && !slots && <p>슬롯 확인 중…</p>}
    {slots?.map((slot) => <div className="save-slot" key={slot.id}>
      <span>슬롯 {slot.id}: {slot.damaged ? '손상된 데이터' : slot.name ?? '빈 슬롯'}</span>{' '}
      <button type="button" onClick={() => onNewGame(slot.id)}>
        {slot.name || slot.damaged ? '새 게임으로 덮어쓰기' : '새 게임'}
      </button>
      {slot.name && <button type="button" onClick={() => onLoad(slot.id)}>불러오기</button>}
      {slot.damaged && slot.hasBackup && <button type="button" onClick={() => onRestore(slot.id)}>백업 복원</button>}
    </div>)}
    {slots?.some((slot) => !slot.name && !slot.damaged) && (() => {
      try { return Boolean(window.localStorage.getItem('digimon-adventure-progress')); }
      catch { return false; }
    })()
      && <button type="button" onClick={() => onImport(slots.find((slot) => !slot.name && !slot.damaged)!.id)}>
        이전 진행 가져오기
      </button>}
    <button type="button" onClick={onBack}>타이틀로</button>
  </section>;
}
