'use client';

import { useEffect, useId, useRef, type MouseEvent, type ReactNode } from 'react';

import { Icon } from '../icons/Icon';
import { Text } from '../typography/Text';

export type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** 하단 버튼 슬롯. 원본 예시는 Secondary "계속 작성" + Primary "나가기" (gap 12, 우측 정렬). */
  footer?: ReactNode;
  className?: string;
};

/**
 * Pencil `Modal/Default`.
 *
 * 네이티브 `<dialog>` + `showModal()` 로 구현한다 — 포커스 트랩·Escape 닫기·top-layer·
 * 배경 inert 처리를 브라우저가 표준으로 제공하므로 직접 구현한 트랩보다 신뢰할 수 있다.
 *
 * - 스크림: `::backdrop` 을 `background-inverse` 45% 로 (원본 "Tap To Dismiss" 스크림)
 * - 스크림 클릭 닫기: dialog 자신이 클릭 대상일 때만 (패널 클릭은 통과)
 * - Escape: 네이티브 `cancel` 이벤트를 onClose 로 연결
 *
 * 다이얼로그: 폭 420 · radius 14, 헤더(제목 heading-sm + 닫기 16) · 본문 · 푸터 구조.
 */
export function Modal({ open, onClose, title, children, footer, className }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  function handleScrimClick(event: MouseEvent<HTMLDialogElement>) {
    // 패널 내부 클릭은 target 이 자식 요소다. dialog 자신이 target 이면 스크림 영역이다.
    if (event.target === dialogRef.current) onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={handleScrimClick}
      className={[
        'm-auto w-[420px] max-w-[calc(100vw-32px)] rounded-14 bg-background-elevated p-0',
        'shadow-[0_8px_24px_rgba(18,20,18,0.35)]',
        'backdrop:bg-background-inverse/45',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <header className="flex items-center justify-between gap-3 border-b border-border-default px-5 py-4">
        <Text variant="heading-sm" as="h2" id={titleId} className="min-w-0 flex-1">
          {title}
        </Text>
        <button
          type="button"
          aria-label="닫기"
          onClick={onClose}
          className="shrink-0 rounded-4 text-text-muted outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
        >
          <Icon name="close" size={16} />
        </button>
      </header>

      <div className="p-5">{children}</div>

      {footer ? <footer className="flex justify-end gap-3 px-5 pb-5 pt-3">{footer}</footer> : null}
    </dialog>
  );
}
