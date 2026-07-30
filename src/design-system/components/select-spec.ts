import type { RADIUS } from '../tokens/tokens';
import { TEXTFIELD_SIZES, type FieldSize } from './field-spec';

type RadiusToken = keyof typeof RADIUS;

/** Select Control 은 TextField Input Control 과 치수 체계를 공유한다 (원본에서 값이 같다). */
export const SELECT_SIZES = TEXTFIELD_SIZES;

/**
 * Pencil `SelectItem/*`. Sm / Md 만 정의되어 있고 Lg 는 없다.
 *
 * Select 는 Sm/Md/Lg 세 사이즈인데 항목(SelectItem)은 원본에 Sm/Md 만 있다.
 * `lg` 팝업은 `md` 항목 스타일로 대체한다 — 발명이 아니라 원본 공백을 문서화한 것이다.
 */
export const SELECT_ITEM_SIZES = {
  sm: { height: 32, radius: 'radius-8', paddingX: 10 },
  md: { height: 40, radius: 'radius-10', paddingX: 12 },
} as const satisfies Record<'sm' | 'md', { height: number; radius: RadiusToken; paddingX: number }>;

/** `lg` Select 의 팝업이 실제로 쓸 항목 사이즈. */
export function selectItemSizeFor(size: FieldSize): keyof typeof SELECT_ITEM_SIZES {
  return size === 'sm' ? 'sm' : 'md';
}

/**
 * Pencil `SelectItem/{Default,Selected,Disabled}/*` 색.
 *
 * `selected` 는 체크 아이콘이 나타나고 배경이 `background-brand` 로 바뀐다 — 다른
 * 컴포넌트의 "selected" 와 달리 텍스트 색도 `text-on-brand` 로 반전된다.
 */
export const SELECT_ITEM_STATE_CLASSES = {
  default: 'bg-background-elevated text-text-default border border-border-default',
  selected: 'bg-background-brand text-text-on-brand border border-border-brand',
  disabled: 'bg-background-disabled text-text-disabled border border-border-disabled cursor-not-allowed',
} as const;
