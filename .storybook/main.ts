import { createReadStream } from 'node:fs';
import { fileURLToPath } from 'node:url';

import type { StorybookConfig } from '@storybook/nextjs-vite';
import type { PluginOption } from 'vite';

/**
 * Storybook 에는 Next 의 라우트 핸들러가 없어서 `/api/naver/map` 이 404 가 되고,
 * 그러면 지도를 쓰는 화면(시안 07·10)이 전부 NaverMap 의 실패 폴백으로만 보인다.
 *
 * 배지·확대축소·주소 pill 은 지도가 떠야만 나오는 것들이라, 그 상태로는 스토리가
 * 시안을 보여주지 못한다. 시안이 참조하는 것과 같은 미리보기 이미지를 돌려준다 —
 * 네이버를 부르지 않으므로 Storybook 에 API 키가 필요하지도 않다.
 */
function naverMapStub(): PluginOption {
  const file = fileURLToPath(new URL('../public/images/naver-map-preview.png', import.meta.url));

  return {
    name: 'naver-map-stub',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (!request.url?.startsWith('/api/naver/map')) return next();

        // URL 만 고쳐 next() 로 넘기면 이미 지나온 정적 파일 미들웨어로 돌아가지 못한다.
        // 여기서 직접 읽어 내려준다.
        response.setHeader('Content-Type', 'image/png');
        createReadStream(file).pipe(response);
      });
    },
  };
}

const config: StorybookConfig = {
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-mcp"
  ],
  "framework": "@storybook/nextjs-vite",
  "staticDirs": [
    "../public"
  ],
  viteFinal: (viteConfig) => {
    viteConfig.plugins = [...(viteConfig.plugins ?? []), naverMapStub()];
    return viteConfig;
  },
};
export default config;