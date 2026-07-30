import { describe, expect, test } from 'vitest';

import { ICON_MAP } from '../icons/icon-map';
import { BADGE_TYPES, BADGE_SIZES, TOAST_TYPES, TOAST_LAYOUT } from './feedback-spec';

/**
 * Pencil 명세 고정.
 * 출처: untitled.pen `Toast/*` `Badge/*`.
 */

describe('Toast', () => {
  test('4개 타입이 각각 -strong 시맨틱 배경과 상태 아이콘을 갖는다', () => {
    expect(TOAST_TYPES).toEqual({
      success: { background: 'background-success-strong', icon: 'check' },
      error: { background: 'background-error-strong', icon: 'error' },
      info: { background: 'background-info-strong', icon: 'info' },
      warning: { background: 'background-warning-strong', icon: 'warning' },
    });
  });

  test('상태 아이콘은 모두 실제 아이콘 세트에 존재한다', () => {
    const missing = Object.values(TOAST_TYPES)
      .map((spec) => spec.icon)
      .filter((name) => !(name in ICON_MAP));

    expect(missing).toEqual([]);
  });

  test('치수: 높이 56 · radius 10 · 패딩 16 · 갭 12 · 아이콘 20', () => {
    expect(TOAST_LAYOUT).toEqual({ height: 56, radius: 'radius-10', paddingX: 16, gap: 12, icon: 20 });
  });
});

describe('Badge', () => {
  test('5개 타입 배경 — neutral 만 secondary, 나머지는 -strong 계열', () => {
    expect(BADGE_TYPES).toEqual({
      neutral: 'background-secondary',
      success: 'background-success-strong',
      error: 'background-error-strong',
      info: 'background-info-strong',
      warning: 'background-warning-strong',
    });
  });

  test('사이즈: md 20 / lg 24, 패딩 8 공통', () => {
    expect(BADGE_SIZES).toEqual({
      md: { height: 20, paddingX: 8 },
      lg: { height: 24, paddingX: 8 },
    });
  });
});
