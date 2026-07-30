'use client';

import { createContext, useContext, useId, type ReactNode } from 'react';

import { Text } from '../typography/Text';
import type { SelectionSize } from './selection-spec';

type RadioGroupContextValue = {
  name: string;
  value: string | null;
  onChange: (value: string) => void;
  size: SelectionSize;
  disabled: boolean;
};

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export type RadioGroupProps = {
  label: string;
  value: string | null;
  onChange: (value: string) => void;
  size?: SelectionSize;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
};

/**
 * Pencil `Radio/*` 8개의 그룹 컨테이너.
 *
 * 원본 프레임의 사용 주석 "Group-only · 단독 사용 금지" 를 코드로 강제한다 —
 * `Radio` 는 이 컨텍스트 밖에서 렌더되면 throw 한다. 라디오는 단독으로 의미가 없고
 * (해제 불가), 같은 `name` 을 공유해야 브라우저의 화살표 키 순회가 동작하기 때문이다.
 */
export function RadioGroup({
  label,
  value,
  onChange,
  size = 'md',
  disabled = false,
  children,
  className,
}: RadioGroupProps) {
  const name = useId();

  return (
    // fieldset 의 암시적 role 은 group 이라 radiogroup 을 명시한다 —
    // 스크린리더가 "라디오 그룹, n개 중 m번째" 로 맥락을 읽을 수 있다.
    <fieldset
      role="radiogroup"
      className={`flex flex-col gap-2 border-0 p-0${className ? ` ${className}` : ''}`}
    >
      <Text
        variant="label-lg"
        as="legend"
        aria-disabled={disabled || undefined}
        className={`mb-1 p-0 ${disabled ? 'text-text-disabled' : ''}`}
      >
        {label}
      </Text>
      <RadioGroupContext.Provider value={{ name, value, onChange, size, disabled }}>
        {children}
      </RadioGroupContext.Provider>
    </fieldset>
  );
}

export type RadioProps = {
  value: string;
  label: string;
  /** 그룹 전체가 아닌 이 항목만 비활성화할 때. 그룹 disabled 와 OR 로 합쳐진다. */
  disabled?: boolean;
  className?: string;
};

const RING_SIZE: Record<SelectionSize, string> = {
  sm: 'size-4', // 16
  md: 'size-5', // 20
};

const DOT_SIZE: Record<SelectionSize, string> = {
  sm: 'size-2', // 8
  md: 'size-2.5', // 10
};

/**
 * Pencil `Radio/{Unselected,Selected}/{Default,Disabled}/{Sm,Md}`.
 *
 * 명세에서 확인한 비직관적인 값: Selected 링의 테두리는 `border-brand` 가 아니라
 * **`border-focus`** (2px) 다. 두 토큰 모두 brand-600 을 참조하므로 현재는 같은 색이지만,
 * 참조 관계가 다르므로 명세를 따른다.
 */
export function Radio({ value, label, disabled: itemDisabled = false, className }: RadioProps) {
  const group = useContext(RadioGroupContext);
  if (!group) {
    // 원본 디자인의 "Group-only · 단독 사용 금지" 규칙.
    throw new Error('Radio 는 RadioGroup 안에서만 사용할 수 있습니다 (Group-only · 단독 사용 금지).');
  }

  const autoId = useId();
  const disabled = group.disabled || itemDisabled;
  const selected = group.value === value;
  const size = group.size;

  return (
    <label
      htmlFor={autoId}
      className={`flex h-6 items-center gap-2 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}${className ? ` ${className}` : ''}`}
    >
      <input
        type="radio"
        id={autoId}
        name={group.name}
        value={value}
        checked={selected}
        disabled={disabled}
        onChange={() => group.onChange(value)}
        className="peer sr-only"
      />

      <span
        aria-hidden="true"
        className={[
          'flex shrink-0 items-center justify-center rounded-full bg-background-elevated',
          RING_SIZE[size],
          selected
            ? disabled
              ? 'border-2 border-border-disabled'
              : 'border-2 border-border-focus'
            : disabled
              ? 'border border-border-disabled'
              : 'border border-border-default',
          'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-border-focus',
          'transition-colors',
        ].join(' ')}
      >
        {selected ? (
          <span
            className={`rounded-full ${DOT_SIZE[size]} ${disabled ? 'bg-text-disabled' : 'bg-background-brand'}`}
          />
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
