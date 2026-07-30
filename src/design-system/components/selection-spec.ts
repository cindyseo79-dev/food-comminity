/**
 * 선택 컨트롤(Checkbox / Radio / Switch / Chip)의 Pencil 치수.
 * selection-spec.test.ts 가 원본 값과의 일치를 고정한다.
 */

export type SelectionSize = 'sm' | 'md';

/** `Checkbox/*`. control 은 정사각 박스, mark 는 내부 체크/바 크기. radius 4 고정. */
export const CHECKBOX_SIZES = {
  sm: { control: 16, mark: 12, gap: 8 },
  md: { control: 20, mark: 16, gap: 8 },
} as const satisfies Record<SelectionSize, { control: number; mark: number; gap: number }>;

/** `Radio/*`. dot 은 항상 ring 의 절반 — 테스트가 이 관계를 고정한다. */
export const RADIO_SIZES = {
  sm: { ring: 16, dot: 8, gap: 8 },
  md: { ring: 20, dot: 10, gap: 8 },
} as const satisfies Record<SelectionSize, { ring: number; dot: number; gap: number }>;

/**
 * `Switch/*`. on 썸 위치(sm 18, md 22)는 trackWidth - thumb - offset 으로 유도된다.
 * 트랙 radius 는 높이의 절반(8/10)이라 rounded-full 로 표현한다.
 */
export const SWITCH_SIZES = {
  sm: { trackWidth: 32, trackHeight: 16, thumb: 12, offset: 2, gap: 8 },
  md: { trackWidth: 40, trackHeight: 20, thumb: 16, offset: 2, gap: 8 },
} as const satisfies Record<
  SelectionSize,
  { trackWidth: number; trackHeight: number; thumb: number; offset: number; gap: number }
>;

/** `Chip/*`. radius 12/16 = 높이 24/32 의 절반 → rounded-full. 라벨은 label-lg. */
export const CHIP_SIZES = {
  sm: { height: 24, paddingX: 6, gap: 4, icon: 16 },
  md: { height: 32, paddingX: 8, gap: 4, icon: 16 },
} as const satisfies Record<
  SelectionSize,
  { height: number; paddingX: number; gap: number; icon: number }
>;
