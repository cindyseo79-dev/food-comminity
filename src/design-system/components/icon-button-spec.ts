export type IconButtonVariant = 'ghost' | 'circleBrand' | 'circleNeutral';

/**
 * Pencil `IconButton/Heart/{Ghost,CircleBrand,CircleNeutral}/48`.
 *
 * 이름의 `Heart` 는 변형 축이 아니라 예시로 쓴 아이콘이다 — 어떤 아이콘이든 들어갈 수 있다.
 * 크기는 48 하나뿐이고 radius 24 = 높이의 절반이라 알약(원형)을 의도한 것이다.
 */
export const ICON_BUTTON_VARIANTS = {
  ghost: { background: null, foreground: 'text-brand' },
  circleBrand: { background: 'background-brand', foreground: 'text-on-brand' },
  circleNeutral: { background: 'background-surface', foreground: 'text-default' },
} as const satisfies Record<
  IconButtonVariant,
  { background: string | null; foreground: string }
>;

/** 48×48, 아이콘 24. */
export const ICON_BUTTON_SIZE = { box: 48, icon: 24 } as const;

/**
 * hover / active 는 Button 과 같은 이유로 파생시켰다 (원본에 포인터 상태가 없음).
 * ghost 는 배경이 없으므로 hover 에서 brand-subtle 배경이 생기도록 했다.
 */
export const ICON_BUTTON_CLASSES: Record<IconButtonVariant, string> = {
  ghost: 'text-text-brand hover:bg-background-brand-subtle active:bg-brand-100',
  circleBrand: 'bg-background-brand text-text-on-brand hover:bg-brand-700 active:bg-brand-800',
  circleNeutral:
    'bg-background-surface text-text-default hover:bg-neutral-200 active:bg-neutral-300',
};
