import type { ButtonHTMLAttributes } from 'react';

import { Icon } from '../icons/Icon';
import type { IconName } from '../icons/icon-map';
import { TEXT_VARIANTS } from '../typography/Text';
import { CHIP_SIZES, type SelectionSize } from './selection-spec';

export type ChipProps = {
  label: string;
  selected?: boolean;
  size?: SelectionSize;
  /** 선행 아이콘. 원본 예시는 `star` 지만 어떤 아이콘이든 가능하다. 생략 가능. */
  icon?: IconName;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & { className?: string };

/** sm: h24 px6 gap4, md: h32 px8 gap4. radius 는 높이의 절반 → rounded-full. */
const SIZE_CLASSES: Record<SelectionSize, string> = {
  sm: 'h-6 px-1.5 gap-1',
  md: 'h-8 px-2 gap-1',
};

/**
 * Pencil `Chip/{Unselected,Selected}/{Default,Disabled}/{Sm,Md}` 8개.
 *
 * 필터 토글 용도이므로 `aria-pressed` 토글 버튼으로 구현한다. Selected 는 SelectItem 과
 * 같은 반전 패턴(배경 brand + 텍스트 on-brand + 테두리 border-brand)이다.
 *
 * hover 는 원본에 없어 Button 과 같은 정책으로 파생했다 (한 단계 진한 배경).
 */
export function Chip({
  label,
  selected = false,
  size = 'md',
  icon,
  disabled = false,
  className,
  type = 'button',
  ...rest
}: ChipProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      aria-pressed={selected}
      className={[
        'inline-flex items-center justify-center rounded-full border font-sans tracking-ds',
        TEXT_VARIANTS['label-lg'].utilities,
        SIZE_CLASSES[size],
        disabled
          ? 'cursor-not-allowed border-border-disabled bg-background-disabled text-text-disabled'
          : selected
            ? 'border-border-brand bg-background-brand text-text-on-brand hover:bg-brand-700 active:bg-brand-800'
            : 'border-border-default bg-background-elevated text-text-default hover:bg-background-surface active:bg-neutral-200',
        'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
        'transition-colors',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {icon ? <Icon name={icon} size={CHIP_SIZES[size].icon} className="shrink-0" /> : null}
      {label}
    </button>
  );
}
