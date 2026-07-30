import type { RADIUS } from '../tokens/tokens';

type RadiusToken = keyof typeof RADIUS;

export type FieldSize = 'sm' | 'md' | 'lg';
export type FieldState = 'default' | 'focused' | 'disabled' | 'error';

/**
 * Pencil `TextField/*` 치수. `Select/*` 도 같은 값을 공유한다 (field-spec.test.ts 로 고정).
 */
export const TEXTFIELD_SIZES = {
  sm: { height: 32, radius: 'radius-10', paddingX: 10, gap: 8, icon: 16 },
  md: { height: 40, radius: 'radius-12', paddingX: 12, gap: 8, icon: 20 },
  lg: { height: 48, radius: 'radius-14', paddingX: 14, gap: 8, icon: 20 },
} as const satisfies Record<
  FieldSize,
  { height: number; radius: RadiusToken; paddingX: number; gap: number; icon: number }
>;

/**
 * Pencil `TextField/*` 상태별 색.
 *
 * `focused` 는 프로퍼티가 아니라 `:focus-within` 으로 표현한다 — 네이티브 포커스와
 * 어긋나는 상태를 만들 수 없게 하기 위해서다 (Button 의 focus 처리와 같은 이유).
 * `disabled` / `error` 는 네이티브 `disabled` 속성과 `error` 프로퍼티로 표현한다.
 */
export const TEXTFIELD_STATE_COLORS = {
  default: {
    border: 'border-default',
    borderWidth: 1,
    background: 'background-elevated',
    helper: 'text-muted',
  },
  focused: {
    border: 'border-focus',
    borderWidth: 2,
    background: 'background-elevated',
    helper: 'text-muted',
  },
  disabled: {
    border: 'border-disabled',
    borderWidth: 1,
    background: 'background-disabled',
    helper: 'text-disabled',
  },
  error: {
    border: 'border-error',
    borderWidth: 1,
    background: 'background-elevated',
    helper: 'text-error',
  },
} as const satisfies Record<
  FieldState,
  { border: string; borderWidth: 1 | 2; background: string; helper: string }
>;

/** Tailwind 클래스. borderWidth 는 정적 클래스로 (border / border-2) 표현한다. */
export const TEXTFIELD_STATE_CLASSES: Record<FieldState, string> = {
  default: 'border-border-default border bg-background-elevated',
  focused: 'border-border-focus border-2 bg-background-elevated',
  disabled: 'border-border-disabled border bg-background-disabled cursor-not-allowed',
  error: 'border-border-error border bg-background-elevated',
};

export const TEXTFIELD_SIZE_CLASSES: Record<FieldSize, string> = {
  sm: 'h-8 rounded-10 px-2.5 gap-2',
  md: 'h-10 rounded-12 px-3 gap-2',
  lg: 'h-12 rounded-14 px-3.5 gap-2',
};
