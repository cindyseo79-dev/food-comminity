'use client';

import { useId, type InputHTMLAttributes } from 'react';

import { Text } from '../typography/Text';
import { CHECKBOX_SIZES, type SelectionSize } from './selection-spec';

export type CheckboxProps = {
  label: string;
  size?: SelectionSize;
  /** 일부 하위 항목만 선택된 상태. `checked` 와 별개 축이다 (원본의 Indeterminate 변형). */
  indeterminate?: boolean;
  error?: boolean;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'size' | 'type'> & {
    className?: string;
  };

const CONTROL_SIZE: Record<SelectionSize, string> = {
  sm: 'size-4', // 16
  md: 'size-5', // 20
};

/**
 * Pencil `Checkbox/{Unchecked,Checked,Indeterminate}/{Default,Disabled,Error}/{Sm,Md}` 18개.
 *
 * 네이티브 `<input type="checkbox">` 를 sr-only 로 유지한다 — 포커스·스페이스 토글·라벨
 * 연결·폼 제출을 브라우저가 처리하고, 시각 표현만 커스텀 박스가 담당한다.
 *
 * 명세에서 확인한 비직관적인 값들:
 * - Checked 상태에서도 테두리는 `border-default` 그대로다 (브랜드색으로 바뀌지 않음)
 * - Error + Checked 는 배경이 `background-destructive` 로 바뀐다 (brand 아님)
 * - `indeterminate` 는 DOM 프로퍼티로만 설정 가능해 콜백 ref 로 반영한다
 */
export function Checkbox({
  label,
  size = 'md',
  indeterminate = false,
  error = false,
  checked,
  disabled = false,
  id,
  className,
  ...rest
}: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const spec = CHECKBOX_SIZES[size];
  const showMark = Boolean(checked) || indeterminate;

  const controlClasses = disabled
    ? 'border-border-disabled bg-background-disabled'
    : error
      ? showMark
        ? 'border-border-error bg-background-destructive'
        : 'border-border-error bg-background-elevated'
      : showMark
        ? 'border-border-default bg-background-brand'
        : 'border-border-default bg-background-elevated';

  const markClass = disabled ? 'stroke-text-disabled' : 'stroke-text-on-brand';

  return (
    <label
      htmlFor={inputId}
      className={`flex h-6 items-center gap-2 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}${className ? ` ${className}` : ''}`}
    >
      <input
        type="checkbox"
        id={inputId}
        checked={checked}
        disabled={disabled}
        aria-invalid={error || undefined}
        className="peer sr-only"
        ref={(node) => {
          // indeterminate 는 HTML 속성이 없고 DOM 프로퍼티로만 설정된다.
          if (node) node.indeterminate = indeterminate;
        }}
        {...rest}
      />

      <span
        aria-hidden="true"
        className={[
          'flex shrink-0 items-center justify-center rounded-4 border',
          CONTROL_SIZE[size],
          controlClasses,
          'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-border-focus',
          'transition-colors',
        ].join(' ')}
      >
        {indeterminate ? (
          <svg width={spec.mark} height={spec.mark} viewBox="0 0 16 16" fill="none">
            <line x1="3" y1="8" x2="13" y2="8" strokeWidth="2" strokeLinecap="round" className={markClass} />
          </svg>
        ) : checked ? (
          <svg width={spec.mark} height={spec.mark} viewBox="0 0 16 16" fill="none">
            <path
              d="M3.5 8.5 L6.5 11.5 L12.5 4.5"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={markClass}
            />
          </svg>
        ) : null}
      </span>

      <Text
        variant="body-md"
        as="span"
        aria-disabled={disabled || undefined}
        className={disabled ? 'text-text-disabled' : 'text-text-default'}
      >
        {label}
      </Text>
    </label>
  );
}
