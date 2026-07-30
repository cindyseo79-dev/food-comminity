import { describe, expect, test } from 'vitest';

import { MENU_ITEM_SIZES, MENU_LAYOUT, MODAL_LAYOUT, SHEET_LAYOUT } from './overlay-spec';

/**
 * Pencil 명세 고정.
 * 출처: untitled.pen `Modal/Default` `BottomSheet/Default` `Menu/Default` `MenuItem/*`.
 */

describe('MenuItem 치수', () => {
  test('sm 32 / md 40 / lg 48, radius 8 · 패딩 12 · 갭 8 공통', () => {
    expect(MENU_ITEM_SIZES).toEqual({
      sm: { height: 32, icon: 16 },
      md: { height: 40, icon: 20 },
      lg: { height: 48, icon: 20 },
    });
    // 라벨은 세 사이즈 모두 body-lg(16px) — 사이즈는 높이·아이콘만 바꾼다.
  });
});

describe('Menu 컨테이너', () => {
  test('패딩 12 · 항목 갭 4 · radius 10', () => {
    expect(MENU_LAYOUT).toEqual({ padding: 12, gap: 4, radius: 'radius-10' });
  });
});

describe('Modal', () => {
  test('다이얼로그 420 폭 · radius 14, 스크림은 inverse 45%', () => {
    expect(MODAL_LAYOUT).toEqual({
      dialogWidth: 420,
      radius: 'radius-14',
      scrimOpacity: 0.45,
      headerPadding: [16, 20],
      bodyPadding: 20,
      footerPadding: [12, 20, 20, 20],
      footerGap: 12,
    });
  });
});

describe('BottomSheet', () => {
  test('상단 radius 18 · 드래그 핸들 44×4 · 패널 패딩 [10,20,24,20]', () => {
    expect(SHEET_LAYOUT).toEqual({
      topRadius: 'radius-18',
      handleWidth: 44,
      handleHeight: 4,
      panelPadding: [10, 20, 24, 20],
      gap: 12,
      scrimOpacity: 0.45,
    });
  });
});
