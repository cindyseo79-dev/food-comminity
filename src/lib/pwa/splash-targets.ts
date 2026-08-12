// 생성 파일 — 직접 고치지 않는다. scripts/pwa-targets.mjs 를 고치고
// npm run pwa:assets 로 이미지와 함께 다시 만든다.
//
// iOS 는 홈 화면에서 실행할 때 해상도가 정확히 맞는 apple-touch-startup-image 만 쓴다.
// 맞는 항목이 없으면 스플래시 없이 빈 화면이 잠깐 보인다.

export const SPLASH_SCREENS = [
  // iPhone SE(1) · 5s · 세로
  { url: '/splash/apple-splash-640x1136.png', media: '(device-width: 320px) and (device-height: 568px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)' },
  // iPhone SE(1) · 5s · 가로
  { url: '/splash/apple-splash-1136x640.png', media: '(device-width: 320px) and (device-height: 568px) and (-webkit-device-pixel-ratio: 2) and (orientation: landscape)' },
  // iPhone SE(2·3) · 8 · 세로
  { url: '/splash/apple-splash-750x1334.png', media: '(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)' },
  // iPhone SE(2·3) · 8 · 가로
  { url: '/splash/apple-splash-1334x750.png', media: '(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: landscape)' },
  // iPhone 8 Plus · 세로
  { url: '/splash/apple-splash-1242x2208.png', media: '(device-width: 414px) and (device-height: 736px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)' },
  // iPhone 8 Plus · 가로
  { url: '/splash/apple-splash-2208x1242.png', media: '(device-width: 414px) and (device-height: 736px) and (-webkit-device-pixel-ratio: 3) and (orientation: landscape)' },
  // iPhone X · XS · 11 Pro · 13 mini · 세로
  { url: '/splash/apple-splash-1125x2436.png', media: '(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)' },
  // iPhone X · XS · 11 Pro · 13 mini · 가로
  { url: '/splash/apple-splash-2436x1125.png', media: '(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: landscape)' },
  // iPhone XR · 11 · 세로
  { url: '/splash/apple-splash-828x1792.png', media: '(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)' },
  // iPhone XR · 11 · 가로
  { url: '/splash/apple-splash-1792x828.png', media: '(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2) and (orientation: landscape)' },
  // iPhone XS Max · 11 Pro Max · 세로
  { url: '/splash/apple-splash-1242x2688.png', media: '(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)' },
  // iPhone XS Max · 11 Pro Max · 가로
  { url: '/splash/apple-splash-2688x1242.png', media: '(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 3) and (orientation: landscape)' },
  // iPhone 12 · 13 · 14 · 세로
  { url: '/splash/apple-splash-1170x2532.png', media: '(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)' },
  // iPhone 12 · 13 · 14 · 가로
  { url: '/splash/apple-splash-2532x1170.png', media: '(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3) and (orientation: landscape)' },
  // iPhone 12·13 Pro Max · 14 Plus · 세로
  { url: '/splash/apple-splash-1284x2778.png', media: '(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)' },
  // iPhone 12·13 Pro Max · 14 Plus · 가로
  { url: '/splash/apple-splash-2778x1284.png', media: '(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3) and (orientation: landscape)' },
  // iPhone 14 Pro · 15 · 16 · 세로
  { url: '/splash/apple-splash-1179x2556.png', media: '(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)' },
  // iPhone 14 Pro · 15 · 16 · 가로
  { url: '/splash/apple-splash-2556x1179.png', media: '(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3) and (orientation: landscape)' },
  // iPhone 15 Pro Max · 16 Plus · 세로
  { url: '/splash/apple-splash-1290x2796.png', media: '(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)' },
  // iPhone 15 Pro Max · 16 Plus · 가로
  { url: '/splash/apple-splash-2796x1290.png', media: '(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3) and (orientation: landscape)' },
  // iPhone 16 Pro · 세로
  { url: '/splash/apple-splash-1206x2622.png', media: '(device-width: 402px) and (device-height: 874px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)' },
  // iPhone 16 Pro · 가로
  { url: '/splash/apple-splash-2622x1206.png', media: '(device-width: 402px) and (device-height: 874px) and (-webkit-device-pixel-ratio: 3) and (orientation: landscape)' },
  // iPhone 16 Pro Max · 세로
  { url: '/splash/apple-splash-1320x2868.png', media: '(device-width: 440px) and (device-height: 956px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)' },
  // iPhone 16 Pro Max · 가로
  { url: '/splash/apple-splash-2868x1320.png', media: '(device-width: 440px) and (device-height: 956px) and (-webkit-device-pixel-ratio: 3) and (orientation: landscape)' },
  // iPad 9.7" · 세로
  { url: '/splash/apple-splash-1536x2048.png', media: '(device-width: 768px) and (device-height: 1024px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)' },
  // iPad 9.7" · 가로
  { url: '/splash/apple-splash-2048x1536.png', media: '(device-width: 768px) and (device-height: 1024px) and (-webkit-device-pixel-ratio: 2) and (orientation: landscape)' },
  // iPad 10.2" · 세로
  { url: '/splash/apple-splash-1620x2160.png', media: '(device-width: 810px) and (device-height: 1080px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)' },
  // iPad 10.2" · 가로
  { url: '/splash/apple-splash-2160x1620.png', media: '(device-width: 810px) and (device-height: 1080px) and (-webkit-device-pixel-ratio: 2) and (orientation: landscape)' },
  // iPad Pro 10.5" · 세로
  { url: '/splash/apple-splash-1668x2224.png', media: '(device-width: 834px) and (device-height: 1112px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)' },
  // iPad Pro 10.5" · 가로
  { url: '/splash/apple-splash-2224x1668.png', media: '(device-width: 834px) and (device-height: 1112px) and (-webkit-device-pixel-ratio: 2) and (orientation: landscape)' },
  // iPad Air 10.9" · 세로
  { url: '/splash/apple-splash-1640x2360.png', media: '(device-width: 820px) and (device-height: 1180px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)' },
  // iPad Air 10.9" · 가로
  { url: '/splash/apple-splash-2360x1640.png', media: '(device-width: 820px) and (device-height: 1180px) and (-webkit-device-pixel-ratio: 2) and (orientation: landscape)' },
  // iPad Pro 11" · 세로
  { url: '/splash/apple-splash-1668x2388.png', media: '(device-width: 834px) and (device-height: 1194px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)' },
  // iPad Pro 11" · 가로
  { url: '/splash/apple-splash-2388x1668.png', media: '(device-width: 834px) and (device-height: 1194px) and (-webkit-device-pixel-ratio: 2) and (orientation: landscape)' },
  // iPad Pro 12.9" · 세로
  { url: '/splash/apple-splash-2048x2732.png', media: '(device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)' },
  // iPad Pro 12.9" · 가로
  { url: '/splash/apple-splash-2732x2048.png', media: '(device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2) and (orientation: landscape)' },
] as const;
