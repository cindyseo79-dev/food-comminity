import type { ReactNode } from 'react';

import { PageShell } from '@/components/PageShell';
import { Icon } from '@/design-system/icons/Icon';
import { Text } from '@/design-system/typography/Text';

/**
 * 장소 등록 흐름(시안 07·08·09)의 상단바.
 *
 * 세 화면이 같은 h50 · 좌우 padding 16 · space-between 구조를 쓰고 좌우 슬롯만 다르다:
 * - 07 장소 등록 : [닫기]  장소 등록  [빈 자리 48]
 * - 08·09 장소 검색 : [뒤로]  장소 검색  [닫기]
 *
 * 오른쪽이 비는 07 에서도 48px 자리를 남긴다. 없애면 제목이 가운데에서 밀린다.
 */
export function PlaceStepHeader({
  title,
  onBack,
  backLabel,
  onClose,
  closeLabel,
}: {
  title: string;
  /** 왼쪽 화살표. 없으면 왼쪽 자리는 닫기 버튼이 된다 (시안 07). */
  onBack?: () => void;
  backLabel?: string;
  onClose: () => void;
  closeLabel: string;
}) {
  return (
    <PageShell className="flex h-[50px] items-center justify-between border-b border-border-default">
      {onBack ? (
        <StepHeaderButton label={backLabel ?? '뒤로'} onClick={onBack} tone="default">
          <Icon name="arrow-left" size={20} />
        </StepHeaderButton>
      ) : (
        <StepHeaderButton label={closeLabel} onClick={onClose} tone="brand">
          <Icon name="close" size={20} />
        </StepHeaderButton>
      )}

      <Text variant="heading-md" as="h1">
        {title}
      </Text>

      {onBack ? (
        <StepHeaderButton label={closeLabel} onClick={onClose} tone="brand">
          <Icon name="close" size={20} />
        </StepHeaderButton>
      ) : (
        // 시안 07 의 빈 "임시저장" 자리(g6BBLO, width 48).
        <span aria-hidden="true" className="size-12" />
      )}
    </PageShell>
  );
}

function StepHeaderButton({
  label,
  onClick,
  tone,
  children,
}: {
  label: string;
  onClick: () => void;
  tone: 'default' | 'brand';
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`flex size-12 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus ${
        tone === 'brand'
          ? 'text-text-brand hover:bg-background-brand-subtle'
          : 'text-text-default hover:bg-background-surface'
      }`}
    >
      {children}
    </button>
  );
}
