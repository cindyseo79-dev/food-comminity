import type { LucideProps } from 'lucide-react';

import { ICON_MAP, type IconName, type IconSize } from './icon-map';

export type IconProps = {
  /** 디자인 시스템 아이콘 이름 (Lucide 이름이 아니라 .pen 에서 쓰는 이름). */
  name: IconName;
  /** 디자인에 존재하는 4개 사이즈만 허용한다. 기본 24. */
  size?: IconSize;
  className?: string;
  /**
   * 접근성 이름.
   *
   * 없으면 장식용으로 간주해 `aria-hidden` 처리한다 — 옆에 텍스트가 있는 경우가 대부분이고,
   * 그때 아이콘까지 읽으면 중복된다. 아이콘만으로 의미를 전달할 때(아이콘 버튼 등)에만 넘긴다.
   */
  label?: string;
} & Omit<LucideProps, 'size' | 'className' | 'role' | 'aria-label' | 'aria-hidden' | 'ref'>;

/**
 * Pencil `Iconography/<name>/<size>` reusable 컴포넌트 144개(36종 × 4사이즈)에 대응한다.
 *
 * 색은 `currentColor` 로 상속하므로 `className="text-text-muted"` 처럼 합성한다.
 *
 * `strokeWidth` 는 lucide 기본값 2를 그대로 쓴다. viewBox 24 가 축소되면서 스트로크도
 * 비례 축소되어 16px 에서 1.33px 가 되는데, 이게 Pencil 이 렌더한 결과와 같다.
 * `absoluteStrokeWidth` 를 켜면 16px 에서도 2px 로 남아 디자인과 어긋난다.
 */
export function Icon({ name, size = 24, className, label, ...rest }: IconProps) {
  const Glyph = ICON_MAP[name];

  return (
    <Glyph
      size={size}
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable={false}
      {...rest}
    />
  );
}
