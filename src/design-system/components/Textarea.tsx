'use client';

import { useId, useState, type TextareaHTMLAttributes } from 'react';

import { Text } from '../typography/Text';

export type TextareaProps = {
  label: string;
  helperText?: string;
  error?: boolean;
  /** 지정하면 하단에 `n / maxLength` 카운터를 렌더한다 (원본의 "0 / 300"). */
  maxLength?: number;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'> & { className?: string };

/**
 * Pencil `Textarea/{Default,Focused,Disabled,Error}` 4개에 대응한다.
 *
 * TextField 와 달리 사이즈 변형이 없다 (원본에 Sm/Md/Lg 없음, 높이 96 고정, 너비 fill).
 * `Focused` 는 `:focus-within` 이 아니라 `:focus` 를 직접 쓴다 — 내부에 아이콘 등
 * 다른 포커스 가능 요소가 없는 단일 textarea 라 focus-within 과 동일하지만, textarea
 * 자신이 포커스 대상이므로 `:focus` 가 더 정확한 표현이다.
 */
export function Textarea({
  label,
  helperText,
  error = false,
  maxLength,
  disabled = false,
  id,
  className,
  onChange,
  defaultValue,
  value,
  ...rest
}: TextareaProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const helperId = `${fieldId}-helper`;

  // 카운터는 제어/비제어 양쪽에서 동작해야 하므로 로컬 상태로 글자 수만 추적한다.
  // value 를 그대로 미러링하지 않는 이유: 제어 컴포넌트로 쓰일 때 value 프로퍼티와
  // 별개로 로컬 상태를 두면 두 값이 어긋날 수 있어, 길이만 얻고 나머지는 위임한다.
  const [length, setLength] = useState(() => String(value ?? defaultValue ?? '').length);

  return (
    <div className={`flex flex-col gap-1.5${className ? ` ${className}` : ''}`}>
      <Text
        variant="label-lg"
        as="label"
        htmlFor={fieldId}
        aria-disabled={disabled || undefined}
        className={disabled ? 'text-text-disabled' : undefined}
      >
        {label}
      </Text>

      <textarea
        id={fieldId}
        disabled={disabled}
        maxLength={maxLength}
        aria-invalid={error || undefined}
        aria-describedby={helperText || maxLength ? helperId : undefined}
        value={value}
        defaultValue={defaultValue}
        onChange={(event) => {
          setLength(event.target.value.length);
          onChange?.(event);
        }}
        className={[
          'h-24 w-full resize-none rounded-12 border p-3 font-sans tracking-ds text-300 font-regular leading-normal outline-none',
          'placeholder:text-text-muted',
          disabled
            ? 'cursor-not-allowed border-border-disabled bg-background-disabled text-text-disabled placeholder:text-text-disabled'
            : error
              ? 'border-border-error bg-background-elevated text-text-default'
              : 'border-border-default bg-background-elevated text-text-default focus:border-2 focus:border-border-focus',
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      />

      {helperText || maxLength ? (
        <div id={helperId} className="flex items-center justify-between gap-2">
          {helperText ? (
            <Text
              variant="label-md"
              aria-disabled={disabled || undefined}
              className={disabled ? 'text-text-disabled' : error ? 'text-text-error' : 'text-text-muted'}
            >
              {helperText}
            </Text>
          ) : (
            <span />
          )}
          {maxLength ? (
            <Text
              variant="label-md"
              aria-disabled={disabled || undefined}
              className={disabled ? 'text-text-disabled' : 'text-text-muted'}
            >
              {length} / {maxLength}
            </Text>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
