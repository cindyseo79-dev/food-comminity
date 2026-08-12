/**
 * 생성할 아이콘·스플래시 목록. 단일 출처.
 *
 * 스플래시 이미지와 layout.tsx 가 읽는 링크 목록을 같은 배열에서 만든다.
 * 두 곳에 나눠 적으면 기기 하나가 빠졌을 때 링크만 남아 404 가 되고,
 * 그 기기에서는 스플래시가 아예 안 뜬다 — 조용히 실패하는 종류의 버그다.
 */

/** 배경색. --color-background-default (= --color-neutral-50) 와 같은 값. */
export const SURFACE = '#F7F6F2';

/**
 * Android maskable 안전영역. 아이콘 한 변의 80% 를 지름으로 하는 원.
 * 런처가 원·둥근네모·물방울 등 어떤 마스크를 씌워도 이 안은 잘리지 않는다.
 * https://w3c.github.io/manifest/#icon-masks
 */
export const MASKABLE_SAFE_RATIO = 0.8;

/** purpose "any" 아이콘이 캔버스에서 차지할 비율. 투명이라 여백이 조금만 있으면 된다. */
export const ANY_ICON_RATIO = 0.92;

/** apple-touch-icon 비율. iOS 가 둥근 사각형으로 깎으므로 조금 더 들여놓는다. */
export const APPLE_ICON_RATIO = 0.78;

/** 스플래시에서 로고를 담을 정사각 박스가 화면 짧은 변에서 차지할 비율. */
export const SPLASH_LOGO_RATIO = 0.32;

/** manifest 가 참조할 PNG 아이콘 크기. */
export const MANIFEST_ICON_SIZES = [192, 512];

/** favicon.ico 안에 넣을 크기. 브라우저 탭·북마크·바탕화면 바로가기 순. */
export const FAVICON_SIZES = [16, 32, 48];

/** apple-touch-icon 한 변. iOS 가 요구하는 값. */
export const APPLE_ICON_SIZE = 180;

/**
 * iOS 스플래시 대상 기기. CSS 픽셀 크기와 DPR 로 media query 를 만든다.
 *
 * 세로 기준으로 적고 가로는 스크립트가 뒤집어 만든다. device-width/height 는
 * 방향이 바뀌어도 그대로 두고 orientation 만 바꾸는 것이 Safari 의 동작이다.
 */
export const SPLASH_DEVICES = [
  { width: 320, height: 568, ratio: 2, label: 'iPhone SE(1) · 5s' },
  { width: 375, height: 667, ratio: 2, label: 'iPhone SE(2·3) · 8' },
  { width: 414, height: 736, ratio: 3, label: 'iPhone 8 Plus' },
  { width: 375, height: 812, ratio: 3, label: 'iPhone X · XS · 11 Pro · 13 mini' },
  { width: 414, height: 896, ratio: 2, label: 'iPhone XR · 11' },
  { width: 414, height: 896, ratio: 3, label: 'iPhone XS Max · 11 Pro Max' },
  { width: 390, height: 844, ratio: 3, label: 'iPhone 12 · 13 · 14' },
  { width: 428, height: 926, ratio: 3, label: 'iPhone 12·13 Pro Max · 14 Plus' },
  { width: 393, height: 852, ratio: 3, label: 'iPhone 14 Pro · 15 · 16' },
  { width: 430, height: 932, ratio: 3, label: 'iPhone 15 Pro Max · 16 Plus' },
  { width: 402, height: 874, ratio: 3, label: 'iPhone 16 Pro' },
  { width: 440, height: 956, ratio: 3, label: 'iPhone 16 Pro Max' },
  { width: 768, height: 1024, ratio: 2, label: 'iPad 9.7"' },
  { width: 810, height: 1080, ratio: 2, label: 'iPad 10.2"' },
  { width: 834, height: 1112, ratio: 2, label: 'iPad Pro 10.5"' },
  { width: 820, height: 1180, ratio: 2, label: 'iPad Air 10.9"' },
  { width: 834, height: 1194, ratio: 2, label: 'iPad Pro 11"' },
  { width: 1024, height: 1366, ratio: 2, label: 'iPad Pro 12.9"' },
];

/**
 * 기기 목록을 실제 생성할 이미지 목록으로 편다.
 * @returns {Array<{ file: string, width: number, height: number, media: string, label: string }>}
 */
export function splashTargets() {
  return SPLASH_DEVICES.flatMap((device) =>
    ['portrait', 'landscape'].map((orientation) => {
      const portrait = orientation === 'portrait';
      const width = (portrait ? device.width : device.height) * device.ratio;
      const height = (portrait ? device.height : device.width) * device.ratio;

      return {
        file: `apple-splash-${width}x${height}.png`,
        width,
        height,
        label: `${device.label} · ${portrait ? '세로' : '가로'}`,
        media:
          `(device-width: ${device.width}px) and (device-height: ${device.height}px) ` +
          `and (-webkit-device-pixel-ratio: ${device.ratio}) and (orientation: ${orientation})`,
      };
    }),
  );
}
