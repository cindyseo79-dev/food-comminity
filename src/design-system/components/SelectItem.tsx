import type { HTMLAttributes } from 'react';

import { Icon } from '../icons/Icon';
import { SELECT_ITEM_STATE_CLASSES } from './select-spec';

export type SelectItemProps = {
  label: string;
  size?: 'sm' | 'md';
  selected?: boolean;
  disabled?: boolean;
  className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'children'>;

/** Pencil 치수를 정적 Tailwind 클래스로. 동적 문자열 조합은 Tailwind JIT 가 인식하지 못한다. */
const SIZE_CLASSES: Record<'sm' | 'md', string> = {
  sm: 'h-8 rounded-8 px-2.5',
  md: 'h-10 rounded-10 px-3',
};

/**
 * Pencil `SelectItem/{Default,Selected,Disabled}/{Sm,Md}` 6개에 대응한다.
 *
 * `Select` 가 팝업 목록을 그릴 때 내부적으로 이 컴포넌트를 쓴다. `role`/`aria-selected`/
 * 클릭·키보드 핸들러는 이 컴포넌트가 아니라 `Select` 의 `<li>` 래퍼가 갖는다 — SelectItem
 * 은 순수 표현 컴포넌트로 두어야 독립된 스토리에서도 인터랙션 걱정 없이 보여줄 수 있다.
 */
export function SelectItem({
  label,
  size = 'md',
  selected = false,
  disabled = false,
  className,
  ...rest
}: SelectItemProps) {
  const state = disabled ? 'disabled' : selected ? 'selected' : 'default';

  return (
    <div
      className={[
        'flex items-center justify-between gap-2 border font-sans tracking-ds text-300 font-regular leading-normal',
        SIZE_CLASSES[size],
        SELECT_ITEM_STATE_CLASSES[state],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {selected ? (
        <Icon name="check" size={size === 'sm' ? 16 : 20} className="shrink-0" />
      ) : null}
    </div>
  );
}
