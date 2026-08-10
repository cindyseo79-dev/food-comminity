import { useId, type InputHTMLAttributes, type Ref } from 'react';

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
  /**
   * 라벨을 시각적으로 숨긴다 (스크린리더에는 그대로 남는다).
   *
   * 시안의 검색 필드(S7Bce · N9TzoG)가 `숨김 필드 라벨` 로 라벨 노드를 꺼둔 형태다.
   * 라벨 자체를 없애지 않는 이유: 필드의 접근성 이름이 사라지면 스크린리더가
   * 무엇을 입력하는 칸인지 알려줄 수 없다.
   */
  hideLabel?: boolean;
  helperText?: string;
  error?: boolean;
  size?: FieldSize;
  leadingIcon?: IconName;
  trailingIcon?: IconName;
  /**
   * 넘기면 trailing 아이콘이 버튼이 된다 (시안 08·09 검색창의 X = 입력 지우기).
   *
   * 시안에서 trailing 아이콘은 그냥 그려진 도형이지만, 검색창의 X 는 누를 수 있게
   * 보이는 이상 실제로 눌려야 한다. 아무 일도 하지 않는 X 를 두면 그게 버그다.
   * 넘기지 않으면 지금까지처럼 장식으로 남는다.
   */
  onTrailingIconClick?: () => void;
  /** trailing 아이콘 버튼의 접근성 이름. `onTrailingIconClick` 과 함께 쓴다. */
  trailingIconLabel?: string;
  /**
   * 내부 `<input>` 의 ref.
   *
   * 지우기 버튼을 누르면 그 버튼이 사라지므로(입력이 비어서) 포커스가 body 로 떨어진다.
   * 소비자가 입력으로 포커스를 되돌릴 수 있어야 해서 열어둔다.
   */
  ref?: Ref<HTMLInputElement>;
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
  hideLabel = false,
  helperText,
  error = false,
  size = 'md',
  leadingIcon,
  trailingIcon,
  onTrailingIconClick,
  trailingIconLabel,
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
        className={
          [hideLabel ? 'sr-only' : null, disabled ? 'text-text-disabled' : null]
            .filter(Boolean)
            .join(' ') || undefined
        }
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

        {trailingIcon && onTrailingIconClick && !disabled ? (
          <button
            type="button"
            aria-label={trailingIconLabel}
            onClick={onTrailingIconClick}
            className="-mr-1 flex shrink-0 items-center justify-center rounded-full p-1 text-text-default transition-colors hover:bg-background-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
          >
            <Icon name={trailingIcon} size={iconSize} />
          </button>
        ) : trailingIcon ? (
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
