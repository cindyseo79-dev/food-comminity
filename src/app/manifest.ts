import type { MetadataRoute } from 'next';

import { APP_DESCRIPTION, APP_NAME, APP_SHORT_NAME, SURFACE_COLOR } from '@/lib/pwa/brand';

/**
 * 웹 앱 매니페스트. Next 가 `/manifest.webmanifest` 로 서빙하고 <link> 도 붙여준다.
 *
 * 아이콘은 `npm run pwa:assets` 가 logo.svg 에서 만든다. purpose 를 나눠 두 벌 쓴다:
 *   any       — 투명. 브라우저가 알아서 배경 위에 올린다.
 *   maskable  — 불투명. 런처가 원·둥근네모 등 제 마스크를 씌우므로 배경이 있어야 하고
 *               로고는 안전영역(지름 80%) 안에 있어야 잘리지 않는다.
 * 한 벌만 두면 Android 홈 화면에서 흰 테두리가 남거나 로고가 잘린다.
 *
 * orientation 은 지정하지 않는다. md 이상에서 가로 레이아웃(AppHeader)을 쓰므로
 * portrait 로 잠그면 태블릿에서 시안과 다른 화면이 뜬다.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: APP_SHORT_NAME,
    description: APP_DESCRIPTION,
    lang: 'ko',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: SURFACE_COLOR,
    theme_color: SURFACE_COLOR,
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      {
        src: '/icons/icon-maskable-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
