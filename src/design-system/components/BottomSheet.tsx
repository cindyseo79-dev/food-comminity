'use client';

import { useEffect, useId, useRef, type MouseEvent, type ReactNode } from 'react';

import { Text } from '../typography/Text';

export type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** 제목 아래 보조 설명. 원본: "선택 없이 닫으려면 바깥 영역을 탭하세요." */
  description?: string;
  children: ReactNode;
  className?: string;
};

/**
 * Pencil `BottomSheet/Default`.
 *
 * Modal 과 같은 네이티브 `<dialog>` 기반이지만 하단 고정 패널이다 —
 * 화면 전체 폭 · 상단만 radius 18 · 드래그 핸들(44×4) · 패딩 [10,20,24,20].
 *
 * 원본 주석 "Tap To Dismiss" 대로 스크림 클릭·Escape 로 닫힌다.
 * 드래그 제스처는 구현하지 않는다 — 원본은 정지 시안이고 핸들은 시각 어포던스다.
 */
export function BottomSheet({ open, onClose, title, description, children, className }: BottomSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  function handleScrimClick(event: MouseEvent<HTMLDialogElement>) {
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
        // 하단 고정: 상하 마진을 auto/0 으로 나눠 top-layer 안에서 아래로 붙인다.
        'mx-auto mb-0 mt-auto w-full max-w-[520px] rounded-t-18 rounded-b-none bg-background-elevated p-0',
        'backdrop:bg-background-inverse/45',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex flex-col items-center gap-3 px-5 pb-6 pt-2.5">
        {/* 드래그 핸들 — 시각 어포던스. 실제 제스처는 없으므로 장식 처리 */}
        <div aria-hidden="true" className="h-1 w-11 rounded-[2px] bg-border-strong" />

        <div className="flex w-full flex-col gap-2.5 py-2">
          <Text variant="heading-sm" as="h2" id={titleId} className="w-full">
            {title}
          </Text>
          {description ? (
            <Text variant="body-md" className="w-full text-text-muted">
              {description}
            </Text>
          ) : null}
          {children}
        </div>
      </div>
    </dialog>
  );
}
