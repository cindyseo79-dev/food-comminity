import { describe, expect, test } from 'vitest';

import { CHECKBOX_SIZES, RADIO_SIZES, SWITCH_SIZES, CHIP_SIZES } from './selection-spec';

/**
 * Pencil 명세 고정.
 * 출처: untitled.pen `Checkbox/*` `Radio/*` `Switch/*` `Chip/*`.
 */

describe('Checkbox 치수', () => {
  test('컨트롤은 sm 16 / md 20, radius 4, 라벨 갭 8 이다', () => {
    expect(CHECKBOX_SIZES).toEqual({
      sm: { control: 16, mark: 12, gap: 8 },
      md: { control: 20, mark: 16, gap: 8 },
    });
  });
});

describe('Radio 치수', () => {
  test('링은 sm 16 / md 20, 선택 점은 링의 절반이다', () => {
    expect(RADIO_SIZES).toEqual({
      sm: { ring: 16, dot: 8, gap: 8 },
      md: { ring: 20, dot: 10, gap: 8 },
    });

    // "점은 링의 절반" 관계가 우연이 아님을 명시적으로 고정한다.
    for (const spec of Object.values(RADIO_SIZES)) {
      expect(spec.dot * 2).toBe(spec.ring);
    }
  });
});

describe('Switch 치수', () => {
  test('트랙과 썸이 Pencil 값과 일치한다', () => {
    expect(SWITCH_SIZES).toEqual({
      sm: { trackWidth: 32, trackHeight: 16, thumb: 12, offset: 2, gap: 8 },
      md: { trackWidth: 40, trackHeight: 20, thumb: 16, offset: 2, gap: 8 },
    });
  });

  test('on 위치는 트랙 너비 - 썸 - 오프셋으로 유도된다', () => {
    // Pencil 의 on 썸 x 는 sm 18, md 22 로 하드코딩되어 있는데
    // 둘 다 trackWidth - thumb - offset 과 같다. 파생 관계를 고정해
    // 트랙 치수가 바뀌면 이동 거리도 따라 틀어지도록 한다.
    expect(SWITCH_SIZES.sm.trackWidth - SWITCH_SIZES.sm.thumb - SWITCH_SIZES.sm.offset).toBe(18);
    expect(SWITCH_SIZES.md.trackWidth - SWITCH_SIZES.md.thumb - SWITCH_SIZES.md.offset).toBe(22);
  });
});

describe('Chip 치수', () => {
  test('sm 24 / md 32, radius 는 높이의 절반(알약)이다', () => {
    expect(CHIP_SIZES).toEqual({
      sm: { height: 24, paddingX: 6, gap: 4, icon: 16 },
      md: { height: 32, paddingX: 8, gap: 4, icon: 16 },
    });
    // Pencil 의 radius 12/16 은 각각 높이 24/32 의 절반 — rounded-full 로 표현한다.
  });

  test('아이콘은 사이즈와 무관하게 16 이다', () => {
    expect(CHIP_SIZES.sm.icon).toBe(CHIP_SIZES.md.icon);
  });
});
