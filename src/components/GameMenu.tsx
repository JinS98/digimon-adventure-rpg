import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';

export type GameMenuTab = 'status' | 'inventory' | 'codex' | 'map' | 'journal' | 'settings';

const tabs: readonly { id: GameMenuTab; label: string }[] = [
  { id: 'status', label: '진행' },
  { id: 'inventory', label: '인벤토리' },
  { id: 'codex', label: '도감' },
  { id: 'map', label: '지도' },
  { id: 'journal', label: '일지' },
  { id: 'settings', label: '설정' },
];

export function GameMenu({ activeTab, onSelect, onClose, children }: {
  activeTab: GameMenuTab;
  onSelect: (tab: GameMenuTab) => void;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    return () => previousFocus?.focus();
  }, []);
  const keepFocusInside = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Tab') return;
    const controls = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex="0"]',
    ) ?? []);
    if (!controls.length) return;
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
  return <div className="game-menu-backdrop">
    <section ref={dialogRef} className="game-menu" role="dialog" aria-modal="true"
      aria-label="모험 메뉴" onKeyDown={keepFocusInside}>
      <header className="game-menu-header">
        <h2>모험 메뉴</h2>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="모험 메뉴 닫기">닫기</button>
      </header>
      <nav className="game-menu-tabs" aria-label="모험 메뉴 항목">
        {tabs.map((tab) => <button key={tab.id} type="button"
          aria-current={activeTab === tab.id ? 'page' : undefined}
          onClick={() => onSelect(tab.id)}>{tab.label}</button>)}
      </nav>
      <div className="game-menu-content">{children}</div>
    </section>
  </div>;
}
