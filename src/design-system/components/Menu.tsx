'use client';

import { useRef, type KeyboardEvent, type ReactNode } from 'react';

export type MenuProps = {
  /** 메뉴의 접근성 이름 (예: "게시글 관리"). role=menu 는 이름이 필수다. */
  label: string;
  children: ReactNode;
  /** Escape 로 메뉴를 닫을 때. 트리거와의 연결(anchor/bottom sheet)은 소비자 소관이다. */
  onClose?: () => void;
  className?: string;
};

/**
 * Pencil `Menu/Default`.
 *
 * 패딩 12 · 항목 갭 4 · radius 10 · 그림자. 원본 프레임의 연결 다이어그램대로
 * "데스크톱은 anchor 팝업, 모바일은 BottomSheet 내용물" 로 쓰인다 — 이 컴포넌트는
 * 패널만 담당하고 트리거·위치 지정은 소비자가 한다.
 *
 * `role="menu"` + roving 포커스: MenuItem 은 tabIndex -1 이고, 컨테이너가
 * ArrowUp/Down·Home/End 로 활성 항목을 옮긴다 (disabled 항목은 건너뜀).
 */
export function Menu({ label, children, onClose, className }: MenuProps) {
  const listRef = useRef<HTMLDivElement>(null);

  function enabledItems(): HTMLButtonElement[] {
    return [...(listRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? [])];
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const items = enabledItems();
    if (items.length === 0) return;

    const current = items.indexOf(document.activeElement as HTMLButtonElement);

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        items[(current + 1) % items.length]?.focus();
        break;
      case 'ArrowUp':
        event.preventDefault();
        items[(current - 1 + items.length) % items.length]?.focus();
        break;
      case 'Home':
        event.preventDefault();
        items[0]?.focus();
        break;
      case 'End':
        event.preventDefault();
        items[items.length - 1]?.focus();
        break;
      case 'Escape':
        if (onClose) {
          event.preventDefault();
          onClose();
        }
        break;
      default:
        break;
    }
  }

  return (
    <div
      ref={listRef}
      role="menu"
      aria-label={label}
      // 메뉴 자체가 탭 정지점이 되고, 내부는 화살표로 순회한다.
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onFocus={(event) => {
        // 컨테이너가 직접 포커스를 받으면 첫 항목으로 넘긴다.
        if (event.target === listRef.current) enabledItems()[0]?.focus();
      }}
      className={[
        'flex w-fit min-w-[214px] flex-col gap-1 rounded-10 border border-border-default bg-background-elevated p-3',
        'shadow-[0_4px_12px_rgba(18,20,18,0.16)]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  );
}
