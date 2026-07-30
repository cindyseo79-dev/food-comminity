import { describe, expect, test } from 'vitest';

import { contrastRatio, wcagLevel } from './contrast';

/**
 * WCAG 2.1 상대 휘도 기반 명암비.
 *
 * 원본 Color Palette 프레임에 이런 주석이 있다:
 *   "neutral-50 대비 3:1 / 4.5:1 선택이 가능하도록 600–950 명도 구간 제공"
 * 이 주장을 문서에 그대로 옮겨 적는 대신 계산해서 검증한다.
 */

describe('contrastRatio', () => {
  test('검정과 흰색은 최대값 21:1 이다', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 2);
  });

  test('같은 색끼리는 1:1 이다', () => {
    expect(contrastRatio('#C83D18', '#C83D18')).toBeCloseTo(1, 5);
  });

  test('순서를 바꿔도 같은 값이다', () => {
    const forward = contrastRatio('#98283A', '#F7F6F2');
    const backward = contrastRatio('#F7F6F2', '#98283A');

    expect(forward).toBeCloseTo(backward, 10);
  });

  test('WCAG 가 예시로 드는 #767676 은 흰 배경에서 4.54:1 이다', () => {
    expect(contrastRatio('#767676', '#FFFFFF')).toBeCloseTo(4.54, 2);
  });

  test('3자리 축약 hex 도 처리한다', () => {
    expect(contrastRatio('#000', '#fff')).toBeCloseTo(21, 2);
  });

  test('대소문자를 구분하지 않는다', () => {
    expect(contrastRatio('#c83d18', '#F7F6F2')).toBeCloseTo(
      contrastRatio('#C83D18', '#f7f6f2'),
      10
    );
  });
});

describe('wcagLevel', () => {
  test('4.5 이상은 본문 텍스트에 쓸 수 있다', () => {
    expect(wcagLevel(4.5)).toBe('AA');
    expect(wcagLevel(21)).toBe('AA');
  });

  test('3 이상 4.5 미만은 큰 텍스트와 UI 요소에만 쓸 수 있다', () => {
    expect(wcagLevel(3)).toBe('AA Large');
    expect(wcagLevel(4.49)).toBe('AA Large');
  });

  test('3 미만은 기준 미달이다', () => {
    expect(wcagLevel(2.99)).toBe('Fail');
    expect(wcagLevel(1)).toBe('Fail');
  });
});
