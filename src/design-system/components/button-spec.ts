import type { RADIUS } from '../tokens/tokens';

type RadiusToken = keyof typeof RADIUS;

export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonVariant = 'primary' | 'secondary' | 'destructive';

/**
 * Pencil `Button/*` 치수.
 *
 * 라벨은 사이즈와 무관하게 label-lg (14px semibold) 다 — Lg 라고 글자가 커지지 않는다.
 * 아이콘은 sm 16, md/lg 20 이다 (md 와 lg 가 같다).
 */
export const BUTTON_SIZES = {
  sm: { height: 32, radius: 'radius-10', paddingX: 12, gap: 6, icon: 16 },
  md: { height: 40, radius: 'radius-12', paddingX: 16, gap: 8, icon: 20 },
  lg: { height: 48, radius: 'radius-14', paddingX: 18, gap: 8, icon: 20 },
} as const satisfies Record<
  ButtonSize,
  { height: number; radius: RadiusToken; paddingX: number; gap: number; icon: number }
>;

/**
 * Pencil `Button/*` 색상 규칙.
 *
 * Pencil 은 27개(타입 3 × 상태 3 × 사이즈 3)를 개별 컴포넌트로 갖고 있지만,
 * 코드에서는 variant / size / disabled / loading 네 개의 프로퍼티로 접힌다.
 */
export const BUTTON_VARIANTS = {
  labelVariant: 'label-lg',

  byVariant: {
    primary: { background: 'background-brand', foreground: 'text-on-brand' },
    secondary: { background: 'background-secondary', foreground: 'text-on-secondary' },
    destructive: { background: 'background-destructive', foreground: 'text-on-destructive' },
  },

  /** 타입과 무관하게 동일하다. */
  disabled: { background: 'background-disabled', foreground: 'text-disabled' },

  /** 배경색은 그대로 두고 아이콘만 바뀐다. disabled 와 달리 회색이 되지 않는다. */
  loading: { keepsVariantColor: true, replacesLeftIcon: true, hidesRightIcon: true },
} as const;

/**
 * Tailwind 클래스 매핑.
 *
 * hover / active 는 원본 디자인에 없다. Pencil 에는 Default / Disabled / Loading 만 있고
 * 포인터 상태 변형이 없다. 그런데 버튼에 hover 피드백이 없으면 못 쓰는 UI 가 되므로
 * 프리미티브 스케일에서 한 단계 진한 색을 파생시켰다 (brand-600 -> 700 -> 800).
 * 디자이너 승인이 필요한 파생값이며 Button 스토리에 명시했다.
 *
 * focus 는 파생이 아니다 — 원본에 `color-border-focus` 시맨틱 토큰이 있어
 * 포커스 표현이 의도되어 있었다. 그 토큰을 focus-visible 링에 쓴다.
 */
export const BUTTON_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-background-brand text-text-on-brand hover:bg-brand-700 active:bg-brand-800',
  secondary:
    'bg-background-secondary text-text-on-secondary hover:bg-neutral-900 active:bg-neutral-950',
  destructive:
    'bg-background-destructive text-text-on-destructive hover:bg-red-800 active:bg-red-900',
};

export const BUTTON_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 rounded-10 px-3 gap-1.5',
  md: 'h-10 rounded-12 px-4 gap-2',
  lg: 'h-12 rounded-14 px-[18px] gap-2',
};

/** 타입과 무관하게 동일. `disabled:` 유틸리티를 쓰지 않는 이유는 loading 도 disabled 속성을 갖기 때문. */
export const BUTTON_DISABLED_CLASS = 'bg-background-disabled text-text-disabled cursor-not-allowed';
