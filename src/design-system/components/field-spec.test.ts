import { describe, expect, test } from 'vitest';

import { RADIUS } from '../tokens/tokens';
import { TEXTFIELD_SIZES, TEXTFIELD_STATE_COLORS } from './field-spec';
import { SELECT_ITEM_SIZES, SELECT_SIZES } from './select-spec';

/**
 * Pencil 명세 고정.
 * 출처: untitled.pen `TextField/*` `Select/*` `SelectItem/*` `Textarea/*`.
 */

describe('TextField 사이즈', () => {
  test('Pencil 의 Sm / Md / Lg 치수와 일치한다', () => {
    expect(TEXTFIELD_SIZES).toEqual({
      sm: { height: 32, radius: 'radius-10', paddingX: 10, gap: 8, icon: 16 },
      md: { height: 40, radius: 'radius-12', paddingX: 12, gap: 8, icon: 20 },
      lg: { height: 48, radius: 'radius-14', paddingX: 14, gap: 8, icon: 20 },
    });
  });

  test('모든 사이즈가 실제로 존재하는 radius 토큰을 참조한다', () => {
    const dangling = Object.values(TEXTFIELD_SIZES).filter((size) => !(size.radius in RADIUS));

    expect(dangling).toEqual([]);
  });
});

describe('TextField 상태 색', () => {
  test('4개 상태가 각각 테두리·배경·helper 색을 갖는다', () => {
    expect(TEXTFIELD_STATE_COLORS).toEqual({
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
    });
  });
});

describe('Select 사이즈', () => {
  test('TextField 와 동일한 치수 체계를 공유한다', () => {
    // 원본에서 Select Control 의 높이/radius/padding 이 TextField Input Control 과 같다.
    expect(SELECT_SIZES).toEqual(TEXTFIELD_SIZES);
  });
});

describe('SelectItem 사이즈', () => {
  test('Sm / Md 만 정의되어 있다 (Lg 없음)', () => {
    // 원본에 SelectItem/*/Lg 가 없다. Select 는 Sm/Md/Lg 인데 항목 스타일은 Sm/Md 뿐이라
    // Select size="lg" 의 팝업은 Md 항목 스타일로 대체한다. 발명이 아니라 원본의 공백을
    // 문서화한 것이다.
    expect(Object.keys(SELECT_ITEM_SIZES)).toEqual(['sm', 'md']);
  });

  test('Md 항목 치수가 SelectItem/Default/Md 와 일치한다', () => {
    expect(SELECT_ITEM_SIZES.md).toEqual({ height: 40, radius: 'radius-10', paddingX: 12 });
  });

  test('Sm 항목 치수가 SelectItem/Default/Sm 과 일치한다', () => {
    expect(SELECT_ITEM_SIZES.sm).toEqual({ height: 32, radius: 'radius-8', paddingX: 10 });
  });
});
