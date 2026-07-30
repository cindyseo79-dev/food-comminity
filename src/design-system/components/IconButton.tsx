import type { ButtonHTMLAttributes } from 'react';

import { Icon } from '../icons/Icon';
import type { IconName } from '../icons/icon-map';
import {
  ICON_BUTTON_CLASSES,
  ICON_BUTTON_SIZE,
  type IconButtonVariant,
} from './icon-button-spec';

export type IconButtonProps = {
  name: IconName;
  variant?: IconButtonVariant;
  /**
   * 접근성 이름. **필수** —  아이콘만 있는 버튼은 이름이 없으면 스크린리더가
   * "버튼" 이라고만 읽어 무엇을 하는 버튼인지 알 수 없다.
   */
  label: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'aria-label'> & {
    className?: string;
  };

/**
 * Pencil `IconButton/Heart/{Ghost,CircleBrand,CircleNeutral}/48`.
 *
 * 이름의 `Heart` 는 변형이 아니라 예시 아이콘이라 `name` 프로퍼티로 열었다.
 * 48 하나뿐이므로 size 프로퍼티는 두지 않았다 — 디자인에 없는 크기를 만들 여지를 주지 않는다.
 */
export function IconButton({
  name,
  variant = 'ghost',
  label,
  className,
  type = 'button',
  disabled = false,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      aria-label={label}
      className={[
        'inline-flex items-center justify-center rounded-full',
        'size-12', // 48px
        disabled
          ? 'bg-background-disabled text-text-disabled cursor-not-allowed'
          : ICON_BUTTON_CLASSES[variant],
        'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
        'transition-colors',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      <Icon name={name} size={ICON_BUTTON_SIZE.icon} />
    </button>
  );
}
