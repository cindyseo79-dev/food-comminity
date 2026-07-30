import type { HTMLAttributes } from 'react';

import { Icon } from '../icons/Icon';
import { Text } from '../typography/Text';
import { TOAST_TYPES, type ToastType } from './feedback-spec';

export type ToastProps = {
  type: ToastType;
  children: string;
  /** 닫기 버튼 콜백. 원본에 닫기 아이콘이 항상 있으므로 필수다. */
  onClose: () => void;
  className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'children' | 'role'>;

const BACKGROUND_CLASSES: Record<ToastType, string> = {
  success: 'bg-background-success-strong',
  error: 'bg-background-error-strong',
  info: 'bg-background-info-strong',
  warning: 'bg-background-warning-strong',
};

/**
 * Pencil `Toast/{Success,Error,Info,Warning}`.
 *
 * h56 · radius 10 · 패딩 16 · 갭 12. 텍스트·아이콘은 4개 타입 모두 `text-inverse` 고
 * 배경만 -strong 시맨틱으로 갈린다.
 *
 * 너비는 고정하지 않는다 — 원본 프레임 주석 "desktop 400px · mobile 328px" 처럼
 * 배치 컨테이너가 정할 문제라 `w-full` 로 채우고 소비자가 제한한다.
 *
 * error/warning 은 `role="alert"`(assertive), success/info 는 `role="status"`(polite) —
 * 실패 알림은 즉시 읽혀야 하지만 성공 확인이 진행 중인 낭독을 끊을 이유는 없다.
 */
export function Toast({ type, children, onClose, className, ...rest }: ToastProps) {
  const spec = TOAST_TYPES[type];
  const urgent = type === 'error' || type === 'warning';

  return (
    <div
      role={urgent ? 'alert' : 'status'}
      {...rest}
      className={[
        'flex h-14 w-full items-center gap-3 rounded-10 px-4 text-text-inverse',
        BACKGROUND_CLASSES[type],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <Icon name={spec.icon} size={20} className="shrink-0" />
      <Text variant="body-md" as="p" className="min-w-0 flex-1 truncate">
        {children}
      </Text>
      <button
        type="button"
        aria-label="알림 닫기"
        onClick={onClose}
        className="shrink-0 rounded-4 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-inverse"
      >
        <Icon name="close" size={20} />
      </button>
    </div>
  );
}
