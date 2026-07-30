import type { ButtonHTMLAttributes } from 'react';

import { Icon } from '../icons/Icon';
import type { IconName } from '../icons/icon-map';
import { type MenuItemSize } from './overlay-spec';

export type MenuItemProps = {
  label: string;
  /** 선행 아이콘 — 원본에 "Optional" 표기. */
  icon?: IconName;
  /** 삭제 등 파괴적 동작. 텍스트·아이콘이 text-error 로 바뀐다. */
  destructive?: boolean;
  size?: MenuItemSize;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & {
    className?: string;
  };

/** sm h32 icon16 / md h40 icon20 / lg h48 icon20. radius 8 · 패딩 12 · 갭 8 공통. */
const SIZE_CLASSES: Record<MenuItemSize, string> = {
  sm: 'h-8',
  md: 'h-10',
  lg: 'h-12',
};

/**
 * Pencil `MenuItem/{Default,Destructive}/{Default,Disabled}/{Sm,Md,Lg}` 12개.
 *
 * `role="menuitem"` 버튼 — `Menu` 컨테이너가 화살표 키 순회를 제공한다.
 * 라벨은 세 사이즈 모두 body-lg(16px)로 동일하고 높이·아이콘만 달라진다.
 * Disabled 는 색 교체에 더해 원본대로 opacity 0.65 를 겹친다.
 */
export function MenuItem({
  label,
  icon,
  destructive = false,
  size = 'md',
  disabled = false,
  className,
  type = 'button',
  ...rest
}: MenuItemProps) {
  return (
    <button
      type={type}
      role="menuitem"
      disabled={disabled}
      // role=menu 안에서는 컨테이너가 roving tabindex 로 포커스를 관리한다.
      tabIndex={-1}
      className={[
        'flex w-full items-center gap-2 rounded-8 px-3 text-left font-sans tracking-ds text-300 font-regular leading-normal',
        SIZE_CLASSES[size],
        disabled
          ? 'cursor-not-allowed bg-background-disabled text-text-disabled opacity-65'
          : destructive
            ? 'bg-background-elevated text-text-error hover:bg-background-error'
            : 'bg-background-elevated text-text-default hover:bg-background-surface',
        // 메뉴 패널이 clip 하므로 링을 안쪽으로 그린다 (음수 오프셋).
        'outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {icon ? (
        <Icon name={icon} size={size === 'sm' ? 16 : 20} className="shrink-0" />
      ) : null}
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </button>
  );
}
