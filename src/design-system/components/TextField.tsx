import { useId, type InputHTMLAttributes } from 'react';

import { Icon } from '../icons/Icon';
import type { IconName } from '../icons/icon-map';
import { Text } from '../typography/Text';
import {
  TEXTFIELD_SIZES,
  TEXTFIELD_SIZE_CLASSES,
  TEXTFIELD_STATE_CLASSES,
  type FieldSize,
} from './field-spec';

export type TextFieldProps = {
  label: string;
  helperText?: string;
  error?: boolean;
  size?: FieldSize;
  leadingIcon?: IconName;
  trailingIcon?: IconName;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'size'> & { className?: string };

/**
 * Pencil `TextField/{Text,Password}/{Default,Focused,Disabled,Error}/{Sm,Md,Lg}` 24개에 대응한다.
 *
 * 상태 매핑:
 * - `Disabled` -> 네이티브 `disabled`
 * - `Error`    -> `error` 프로퍼티. 테두리와 helper 텍스트 색만 바뀐다 (배경은 그대로)
 * - `Focused`  -> `:focus-within`. 프로퍼티로 열지 않는다 — 실제 포커스와 어긋나는
 *   상태를 만들 수 없어야 한다 (Button 의 focus 처리와 같은 이유)
 *
 * `type="password"` 의 leading/trailing 아이콘은 원본에서 각각 `user`, `more-horizontal` 을
 * 쓴다 — 36종 아이콘 세트에 `eye`/`lock` 이 없어서 대체된 것으로 보인다. 컴포넌트는 아이콘을
 * 프로퍼티로 받으므로 이 선택을 강제하지 않는다.
 *
 * 라벨과 helper 텍스트에 `aria-disabled` 를 함께 붙이는 이유: 이 둘은 `<input disabled>` 의
 * 형제 요소라 네이티브 `disabled` 의 접근성 트리 상속을 받지 못한다. WCAG 1.4.3 은 "비활성
 * UI 컴포넌트에 속한 텍스트"를 명암비 기준에서 제외하는데, axe-core 의 color-contrast 검사는
 * 이 예외를 요소 자신 또는 조상의 `disabled`/`aria-disabled="true"` 로 판단한다. 마킹이
 * 없으면 `text-disabled`(#A7A6A0, 2.25:1)가 실제 위반으로 잡힌다 — 실제로 잡혔었다.
 */
export function TextField({
  label,
  helperText,
  error = false,
  size = 'md',
  leadingIcon,
  trailingIcon,
  disabled = false,
  id,
  className,
  ...rest
}: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const helperId = `${inputId}-helper`;
  const { icon: iconSize } = TEXTFIELD_SIZES[size];

  return (
    <div className={`flex flex-col gap-1${className ? ` ${className}` : ''}`}>
      <Text
        variant="label-lg"
        as="label"
        htmlFor={inputId}
        aria-disabled={disabled || undefined}
        className={disabled ? 'text-text-disabled' : undefined}
      >
        {label}
      </Text>

      <div
        className={[
          'flex items-center font-sans tracking-ds',
          TEXT_FIELD_TEXT_UTILITIES,
          TEXTFIELD_SIZE_CLASSES[size],
          disabled ? TEXTFIELD_STATE_CLASSES.disabled : error ? TEXTFIELD_STATE_CLASSES.error : TEXTFIELD_STATE_CLASSES.default,
          // :focus-within 오버라이드. disabled 일 때는 포커스를 받을 수 없으므로 무의미하지만
          // 명시적으로 함께 두면 상태 우선순위를 코드만 보고 알 수 있다.
          !disabled && 'focus-within:border-2 focus-within:border-border-focus',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {leadingIcon ? (
          <Icon
            name={leadingIcon}
            size={iconSize}
            className={`shrink-0 ${disabled ? 'text-text-disabled' : 'text-text-default'}`}
          />
        ) : null}

        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={error || undefined}
          aria-describedby={helperText ? helperId : undefined}
          className="min-w-0 flex-1 bg-transparent text-text-default outline-none placeholder:text-text-muted disabled:text-text-disabled disabled:placeholder:text-text-disabled"
          {...rest}
        />

        {trailingIcon ? (
          <Icon
            name={trailingIcon}
            size={iconSize}
            className={`shrink-0 ${disabled ? 'text-text-disabled' : 'text-text-default'}`}
          />
        ) : null}
      </div>

      {helperText ? (
        <Text
          variant="label-md"
          id={helperId}
          aria-disabled={disabled || undefined}
          className={disabled ? 'text-text-disabled' : error ? 'text-text-error' : 'text-text-muted'}
        >
          {helperText}
        </Text>
      ) : null}
    </div>
  );
}

/** 입력 텍스트 자체의 타이포. Pencil 은 사이즈와 무관하게 body-lg(16px regular) 를 쓴다. */
const TEXT_FIELD_TEXT_UTILITIES = 'text-300 font-regular leading-normal';
