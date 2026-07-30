import type { RADIUS } from '../tokens/tokens';

type RadiusToken = keyof typeof RADIUS;

export type MenuItemSize = 'sm' | 'md' | 'lg';

/** Pencil `MenuItem/*`. radius 8 · 패딩 12 · 갭 8 공통, 라벨은 전부 body-lg(16px). */
export const MENU_ITEM_SIZES = {
  sm: { height: 32, icon: 16 },
  md: { height: 40, icon: 20 },
  lg: { height: 48, icon: 20 },
} as const satisfies Record<MenuItemSize, { height: number; icon: number }>;

/** Pencil `Menu/Default`. 너비 214 는 항목 190 + 패딩 12×2 라 컨테이너가 정한다. */
export const MENU_LAYOUT = {
  padding: 12,
  gap: 4,
  radius: 'radius-10',
} as const satisfies { padding: number; gap: number; radius: RadiusToken };

/** Pencil `Modal/Default`. */
export const MODAL_LAYOUT = {
  dialogWidth: 420,
  radius: 'radius-14',
  scrimOpacity: 0.45,
  headerPadding: [16, 20],
  bodyPadding: 20,
  footerPadding: [12, 20, 20, 20],
  footerGap: 12,
} as const;

/** Pencil `BottomSheet/Default`. */
export const SHEET_LAYOUT = {
  topRadius: 'radius-18',
  handleWidth: 44,
  handleHeight: 4,
  panelPadding: [10, 20, 24, 20],
  gap: 12,
  scrimOpacity: 0.45,
} as const;
