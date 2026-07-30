import type { ButtonHTMLAttributes } from 'react';

import { Text } from '../typography/Text';
import type { SelectionSize } from './selection-spec';

export type SwitchProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  size?: SelectionSize;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'onChange' | 'role'> & {
    className?: string;
  };

/** 트랙·썸을 정적 Tailwind 클래스로. sm: 32×16 썸12, md: 40×20 썸16. on 이동거리 = 트랙 - 썸 - 오프셋×2. */
const TRACK_CLASSES: Record<SelectionSize, string> = {
  sm: 'h-4 w-8',
  md: 'h-5 w-10',
};

const THUMB_CLASSES: Record<SelectionSize, { base: string; on: string }> = {
  sm: { base: 'size-3 left-[2px]', on: 'translate-x-4' }, // 18-2 = 16px
  md: { base: 'size-4 left-[2px]', on: 'translate-x-5' }, // 22-2 = 20px
};

/**
 * Pencil `Switch/{Off,On}/{Default,Disabled}/{Sm,Md}` 8개.
 *
 * 원본 프레임의 사용 주석 "Standalone-only · 단독 사용 전용" 에 따라 그룹 개념이 없다 —
 * 설정 항목 하나가 즉시 적용되는 on/off 에만 쓴다. 폼 제출용 선택은 Checkbox 를 쓴다.
 *
 * `role="switch"` + `aria-checked` 버튼으로 구현한다. 체크박스와 달리 스위치는
 * "즉시 효력이 생기는 상태 전환" 의미를 갖고, 스크린리더가 "켜짐/꺼짐" 으로 읽는다.
 *
 * 명세에서 확인한 비직관적인 값: Off 썸은 회색이 아니라 `text-default`(진한 색)다.
 */
export function Switch({
  label,
  checked,
  onChange,
  size = 'md',
  disabled = false,
  className,
  ...rest
}: SwitchProps) {
  const thumb = THUMB_CLASSES[size];

  return (
    <label
      className={`flex h-6 items-center gap-2 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}${className ? ` ${className}` : ''}`}
    >
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        {...rest}
        className={[
          'relative shrink-0 rounded-full border transition-colors',
          TRACK_CLASSES[size],
          disabled
            ? 'border-border-disabled bg-background-disabled'
            : checked
              ? 'border-border-brand bg-background-brand'
              : 'border-border-default bg-background-surface',
          'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
        ].join(' ')}
      >
        <span
          aria-hidden="true"
          className={[
            'absolute top-1/2 -translate-y-1/2 rounded-full transition-transform',
            thumb.base,
            checked ? thumb.on : 'translate-x-0',
            disabled ? 'bg-text-disabled' : checked ? 'bg-text-on-brand' : 'bg-text-default',
          ].join(' ')}
        />
      </button>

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
