'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

import { Icon } from '../icons/Icon';
import { Text } from '../typography/Text';
import { TEXTFIELD_SIZE_CLASSES, TEXTFIELD_STATE_CLASSES, type FieldSize } from './field-spec';
import { SelectItem } from './SelectItem';
import { selectItemSizeFor } from './select-spec';

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export type SelectProps = {
  label: string;
  options: SelectOption[];
  value: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  helperText?: string;
  error?: boolean;
  disabled?: boolean;
  size?: FieldSize;
  className?: string;
};

/**
 * Pencil `Select/{Default,Focused,Disabled,Error}/{Sm,Md,Lg}` + `SelectItem/*` 에 대응한다.
 *
 * 팝업 항목이 `background-brand` 선택색과 체크 아이콘 등 커스텀 스타일을 갖고 있어
 * 네이티브 `<select>` 로는 재현할 수 없다 (OS 가 옵션 목록을 렌더해 CSS 가 닿지 않는다).
 * 그래서 WAI-ARIA APG 의 "Listbox Popup" 패턴으로 직접 구현했다:
 *
 * - 트리거 버튼: `aria-haspopup="listbox"` `aria-expanded` `aria-controls`
 * - 목록: `role="listbox"`, 항목은 `role="option"` + roving tabindex
 * - 키보드: ArrowUp/Down 으로 이동, Home/End 로 처음/끝, Enter/Space 로 선택,
 *   Escape 로 닫고 트리거로 포커스 복귀
 * - 열린 상태에서 바깥을 클릭하면 닫힌다
 *
 * `size="lg"` 의 팝업 항목은 `md` 스타일을 쓴다 — 원본에 SelectItem 의 Lg 변형이 없다
 * (select-spec.ts 의 `selectItemSizeFor` 참고).
 */
export function Select({
  label,
  options,
  value,
  onChange,
  placeholder = '선택해주세요',
  helperText,
  error = false,
  disabled = false,
  size = 'md',
  className,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLLIElement | null)[]>([]);

  const autoId = useId();
  const buttonId = `${autoId}-button`;
  const listboxId = `${autoId}-listbox`;
  const labelId = `${autoId}-label`;
  const helperId = `${autoId}-helper`;

  const selected = options.find((option) => option.value === value) ?? null;
  const itemSize = selectItemSizeFor(size);

  // 바깥 클릭 시 닫는다.
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  // 열릴 때 활성 옵션(선택된 항목, 없으면 첫 항목)으로 포커스를 옮긴다.
  //
  // activeIndex 자체는 effect 안에서 계산하지 않는다 — effect 안에서 setState 를 동기
  // 호출하면 추가 렌더가 한 번 더 발생한다 (react-hooks/set-state-in-effect). 대신 여는
  // 시점(트리거 클릭·키다운)에 openWithActiveIndex 가 activeIndex 를 함께 세팅하고,
  // 이 effect 는 그 값으로 DOM 포커스를 옮기는 부수효과만 담당한다 — DOM 이 커밋된 뒤에만
  // 실제 li 노드에 포커스를 줄 수 있으므로 effect 가 필요하다.
  useEffect(() => {
    if (!open) return;
    optionRefs.current[activeIndex]?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 열릴 때 1회만 포커스를 옮긴다.
  }, [open]);

  function initialActiveIndex(): number {
    const index = selected ? options.findIndex((o) => o.value === selected.value) : 0;
    return index < 0 ? 0 : index;
  }

  function openWithActiveIndex() {
    setActiveIndex(initialActiveIndex());
    setOpen(true);
  }

  function firstEnabledFrom(start: number, step: 1 | -1): number {
    let index = start;
    for (let i = 0; i < options.length; i++) {
      if (!options[index]?.disabled) return index;
      index = (index + step + options.length) % options.length;
    }
    return start;
  }

  function moveActive(nextIndex: number) {
    const clamped = firstEnabledFrom(
      ((nextIndex % options.length) + options.length) % options.length,
      nextIndex >= activeIndex ? 1 : -1
    );
    setActiveIndex(clamped);
    optionRefs.current[clamped]?.focus();
  }

  function commitSelection(index: number) {
    const option = options[index];
    if (!option || option.disabled) return;
    onChange(option.value);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openWithActiveIndex();
    }
  }

  function handleOptionKeyDown(event: KeyboardEvent<HTMLLIElement>, index: number) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        moveActive(index + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        moveActive(index - 1);
        break;
      case 'Home':
        event.preventDefault();
        moveActive(firstEnabledFrom(0, 1));
        break;
      case 'End':
        event.preventDefault();
        moveActive(firstEnabledFrom(options.length - 1, -1));
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        commitSelection(index);
        break;
      case 'Escape':
        event.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
        break;
      case 'Tab':
        setOpen(false);
        break;
      default:
        break;
    }
  }

  const state = disabled ? 'disabled' : error ? 'error' : 'default';

  return (
    <div ref={rootRef} className={`relative flex flex-col gap-1${className ? ` ${className}` : ''}`}>
      <Text
        variant="label-lg"
        as="label"
        id={labelId}
        htmlFor={buttonId}
        aria-disabled={disabled || undefined}
        className={disabled ? 'text-text-disabled' : undefined}
      >
        {label}
      </Text>

      <button
        ref={buttonRef}
        type="button"
        id={buttonId}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-labelledby={`${labelId} ${buttonId}`}
        aria-describedby={helperText ? helperId : undefined}
        onClick={() => {
          if (disabled) return;
          if (open) setOpen(false);
          else openWithActiveIndex();
        }}
        onKeyDown={handleTriggerKeyDown}
        className={[
          'flex w-full items-center justify-between font-sans tracking-ds text-300 font-regular leading-normal',
          TEXTFIELD_SIZE_CLASSES[size],
          TEXTFIELD_STATE_CLASSES[state],
          !disabled && open && 'border-2 border-border-focus',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span className={`min-w-0 flex-1 truncate text-left ${selected ? 'text-text-default' : 'text-text-muted'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <Icon
          name="chevron-down"
          size={size === 'sm' ? 16 : 20}
          className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open ? (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          className="absolute top-full z-10 mt-1 flex w-full flex-col gap-1 rounded-10 border border-border-default bg-background-elevated p-3 shadow-[0_4px_12px_rgba(18,20,18,0.16)]"
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              ref={(node) => {
                optionRefs.current[index] = node;
              }}
              role="option"
              aria-selected={option.value === value}
              aria-disabled={option.disabled || undefined}
              tabIndex={index === activeIndex ? 0 : -1}
              onKeyDown={(event) => handleOptionKeyDown(event, index)}
              onClick={() => commitSelection(index)}
              className="outline-none"
            >
              <SelectItem
                label={option.label}
                size={itemSize}
                selected={option.value === value}
                disabled={option.disabled}
              />
            </li>
          ))}
        </ul>
      ) : null}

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
