import { describe, expect, test } from 'vitest';

import { RADIUS } from '../tokens/tokens';
import { BUTTON_SIZES, BUTTON_VARIANTS } from './button-spec';
import { ICON_BUTTON_VARIANTS } from './icon-button-spec';

/**
 * Pencil 명세를 코드에 고정한다.
 *
 * 출처: untitled.pen `Button/*` `IconButton/*` reusable 컴포넌트.
 * 값이 디자인과 어긋나면 여기서 실패해야 한다.
 */

describe('Button 사이즈', () => {
  test('Pencil 의 Sm / Md / Lg 치수와 일치한다', () => {
    expect(BUTTON_SIZES).toEqual({
      sm: { height: 32, radius: 'radius-10', paddingX: 12, gap: 6, icon: 16 },
      md: { height: 40, radius: 'radius-12', paddingX: 16, gap: 8, icon: 20 },
      lg: { height: 48, radius: 'radius-14', paddingX: 18, gap: 8, icon: 20 },
    });
  });

  test('모든 사이즈가 실제로 존재하는 radius 토큰을 참조한다', () => {
    const dangling = Object.values(BUTTON_SIZES).filter((size) => !(size.radius in RADIUS));

    expect(dangling).toEqual([]);
  });

  test('라벨 타이포는 사이즈와 무관하게 label-lg 다', () => {
    // Pencil 에서 Sm/Md/Lg 모두 font-size-200 + font-weight-semibold 를 쓴다.
    // 사이즈가 커져도 글자는 14px 로 유지된다 — 추측하면 틀리는 지점.
    expect(BUTTON_VARIANTS.labelVariant).toBe('label-lg');
  });
});

describe('Button 변형', () => {
  test('3개 타입이 각각 배경과 전경 시맨틱 토큰을 갖는다', () => {
    expect(Object.keys(BUTTON_VARIANTS.byVariant)).toEqual([
      'primary',
      'secondary',
      'destructive',
    ]);
  });

  test('disabled 는 타입과 무관하게 같은 토큰을 쓴다', () => {
    // Pencil 에서 Primary/Secondary/Destructive 의 Disabled 가 모두
    // background-disabled + text-disabled 로 동일하다.
    expect(BUTTON_VARIANTS.disabled).toEqual({
      background: 'background-disabled',
      foreground: 'text-disabled',
    });
  });

  test('loading 은 타입 색을 유지한다', () => {
    // Pencil 의 Loading 은 배경이 여전히 background-brand 다 (disabled 색이 아니다).
    // 왼쪽 아이콘이 스피너로 바뀌고 오른쪽 아이콘이 사라진다.
    expect(BUTTON_VARIANTS.loading).toEqual({
      keepsVariantColor: true,
      replacesLeftIcon: true,
      hidesRightIcon: true,
    });
  });
});

describe('IconButton 변형', () => {
  test('Pencil 의 3개 변형과 일치한다', () => {
    expect(ICON_BUTTON_VARIANTS).toEqual({
      ghost: { background: null, foreground: 'text-brand' },
      circleBrand: { background: 'background-brand', foreground: 'text-on-brand' },
      circleNeutral: { background: 'background-surface', foreground: 'text-default' },
    });
  });
});
