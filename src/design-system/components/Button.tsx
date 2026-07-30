import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { Icon } from '../icons/Icon';
import type { IconName } from '../icons/icon-map';
import { TEXT_VARIANTS } from '../typography/Text';
import {
  BUTTON_CLASSES,
  BUTTON_DISABLED_CLASS,
  BUTTON_SIZES,
  BUTTON_SIZE_CLASSES,
  BUTTON_VARIANTS,
  type ButtonSize,
  type ButtonVariant,
} from './button-spec';

export type ButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: IconName;
  rightIcon?: IconName;
  /**
   * 로딩 중. 왼쪽 아이콘이 스피너로 바뀌고 오른쪽 아이콘이 숨는다 (원본 Loading 상태와 동일).
   * 배경색은 그대로 유지되므로 disabled 와 시각적으로 구분된다.
   *
   * 클릭은 막히지만 회색으로 바뀌지는 않는다.
   */
  loading?: boolean;
  children?: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & { className?: string };

/**
 * Pencil `Button/{Primary,Secondary,Destructive}/{Default,Disabled,Loading}/{Sm,Md,Lg}` 27개에 대응한다.
 *
 * Pencil 의 "상태"가 코드에서 어떻게 갈라지는지:
 * - `Disabled` -> 네이티브 `disabled` 속성
 * - `Loading`  -> `loading` 프로퍼티
 * - 포인터/포커스 상태는 프로퍼티로 만들지 않는다. `:hover` / `:focus-visible` 로 처리한다 —
 *   프로퍼티로 열어두면 키보드 포커스와 무관하게 포커스 링을 가짜로 그릴 수 있게 되어
 *   접근성이 깨진다.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  loading = false,
  disabled = false,
  children,
  className,
  type = 'button',
  ...rest
}: ButtonProps) {
  const { icon: iconSize } = BUTTON_SIZES[size];

  // loading 도 disabled 속성을 갖지만 회색이 되어서는 안 되므로
  // `disabled:` 유틸리티 대신 시각 상태를 직접 계산한다.
  const visualClasses = disabled ? BUTTON_DISABLED_CLASS : BUTTON_CLASSES[variant];

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={[
        'inline-flex items-center justify-center font-sans tracking-ds',
        TEXT_VARIANTS[BUTTON_VARIANTS.labelVariant].utilities,
        BUTTON_SIZE_CLASSES[size],
        visualClasses,
        'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
        'transition-colors',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {loading ? (
        <SpinnerGlyph size={iconSize} />
      ) : leftIcon ? (
        <Icon name={leftIcon} size={iconSize === 16 ? 16 : 20} className="shrink-0" />
      ) : null}

      <span className="min-w-0 truncate">{children}</span>

      {/* 원본 Loading 상태는 오른쪽 아이콘을 숨긴다 (enabled: false). */}
      {!loading && rightIcon ? (
        <Icon name={rightIcon} size={iconSize === 16 ? 16 : 20} className="shrink-0" />
      ) : null}
    </button>
  );
}

/**
 * 버튼 안의 로딩 표시.
 *
 * 원본은 `refresh-cw` 아이콘을 쓴다 (별도 Spinner 컴포넌트가 아니다). 아이콘을 그대로
 * 쓰되 회전시켜 로딩임을 전달한다. 색은 버튼 전경색을 상속한다.
 */
function SpinnerGlyph({ size }: { size: number }) {
  return (
    <Icon
      name="refresh"
      size={size === 16 ? 16 : 20}
      className="shrink-0 motion-safe:animate-spin"
    />
  );
}
