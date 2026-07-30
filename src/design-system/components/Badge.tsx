import type { HTMLAttributes } from 'react';

import { Text } from '../typography/Text';
import { type BadgeSize, type BadgeType } from './feedback-spec';

export type BadgeProps = {
  type?: BadgeType;
  size?: BadgeSize;
  children: string;
  className?: string;
} & Omit<HTMLAttributes<HTMLElement>, 'className' | 'children'>;

const BACKGROUND_CLASSES: Record<BadgeType, string> = {
  neutral: 'bg-background-secondary',
  success: 'bg-background-success-strong',
  error: 'bg-background-error-strong',
  info: 'bg-background-info-strong',
  warning: 'bg-background-warning-strong',
};

/** md h20 / lg h24, 패딩 8 공통. radius 999 = 알약 → rounded-full. */
const SIZE_CLASSES: Record<BadgeSize, string> = {
  md: 'h-5 px-2',
  lg: 'h-6 px-2',
};

/**
 * Pencil `Badge/{Neutral,Success,Error,Info,Warning}/{Md,Lg}` 10개.
 *
 * 상태 라벨 표시 전용 — 클릭할 수 없고 상호작용이 없다. 라벨은 두 사이즈 모두
 * label-md(12px)로 동일하고 높이·패딩만 달라진다.
 */
export function Badge({ type = 'neutral', size = 'md', children, className, ...rest }: BadgeProps) {
  return (
    <Text
      variant="label-md"
      as="span"
      {...rest}
      className={[
        'inline-flex items-center justify-center rounded-full text-text-inverse',
        SIZE_CLASSES[size],
        BACKGROUND_CLASSES[type],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </Text>
  );
}
