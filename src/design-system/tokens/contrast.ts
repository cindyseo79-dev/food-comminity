/**
 * WCAG 2.1 명암비 계산.
 *
 * 원본 Color Palette 프레임의 주석
 *   "neutral-50 대비 3:1 / 4.5:1 선택이 가능하도록 600–950 명도 구간 제공"
 * 을 문서에 옮겨 적는 대신 실제로 계산해 보여주기 위한 것이다.
 *
 * https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio
 */

/** `#RGB` 또는 `#RRGGBB` 를 0–255 채널로. */
function channels(hex: string): [number, number, number] {
  const raw = hex.replace('#', '');
  const full =
    raw.length === 3
      ? raw
          .split('')
          .map((c) => c + c)
          .join('')
      : raw;

  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    throw new Error(`hex 색상으로 해석할 수 없습니다: ${hex}`);
  }

  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

/** 상대 휘도. sRGB 감마를 되돌린 뒤 사람 눈의 채널 민감도로 가중 평균한다. */
function relativeLuminance(hex: string): number {
  const linear = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

/** 두 색의 명암비. 1(동일) ~ 21(검정·흰색). 인자 순서는 결과에 영향을 주지 않는다. */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);

  return (lighter + 0.05) / (darker + 0.05);
}

export type WcagLevel = 'AA' | 'AA Large' | 'Fail';

/**
 * 명암비를 WCAG AA 판정으로.
 *
 * - `AA`       4.5:1 이상 — 본문 텍스트 가능
 * - `AA Large` 3:1 이상 — 큰 텍스트(24px 이상 또는 19px 이상 굵게)와 UI 요소만
 * - `Fail`     3:1 미만
 */
export function wcagLevel(ratio: number): WcagLevel {
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Large';
  return 'Fail';
}
