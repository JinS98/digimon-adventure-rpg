import { useEffect, useState } from 'react';
import { inventoryItems, type InventoryItemId } from '../data/inventoryItems';
import type { ProgressData } from '../domain/progressData';
import type { KeyboardKey } from '../domain/inputActions';
import { matchesKeyboardKey } from '../domain/keyboardCode';

export function InventoryPanel({ progress, canUse, shortcutEnabled = true, shortcutKey = 'I', onUse,
  embedded = false }: {
  progress: ProgressData; canUse: boolean; shortcutEnabled?: boolean;
  shortcutKey?: KeyboardKey; onUse: (id: InventoryItemId) => void; embedded?: boolean;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (embedded || !shortcutEnabled || !matchesKeyboardKey(event.code, shortcutKey) || event.repeat
        || event.altKey || event.ctrlKey || event.metaKey
        || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      event.preventDefault();
      setOpen((current) => !current);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [embedded, shortcutEnabled, shortcutKey]);
  const entries = (Object.keys(inventoryItems) as InventoryItemId[])
    .filter((id) => (progress.inventory[id] ?? 0) > 0);
  return <section className="inventory-panel" aria-label="인벤토리">
    {!embedded && <button type="button" aria-expanded={open} aria-controls="inventory-contents"
      onClick={() => setOpen((current) => !current)}>{open ? '인벤토리 닫기' : '인벤토리 열기'} ({shortcutKey})</button>
    }
    {(embedded || open) && <div id="inventory-contents"><h2>인벤토리</h2>
      {entries.length === 0 ? <p>보유한 아이템이 없습니다.</p> : <ul>{entries.map((id) => <li key={id}>
        {inventoryItems[id].label} × {progress.inventory[id]}
        {inventoryItems[id].kind === 'consumable' && <button type="button"
          disabled={!canUse || progress.energy >= 100} onClick={() => onUse(id)}>사용</button>}
      </li>)}</ul>}
    </div>}
  </section>;
}
