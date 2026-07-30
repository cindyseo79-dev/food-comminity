import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';

import { playwright } from '@vitest/browser-playwright';

const dirname =
  typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

/**
 * 이 프로젝트 경로에는 한글(`수업강의`)이 들어있다.
 *
 * `@storybook/addon-vitest` 10.5.5 는 변환한 스토리 파일 끝에 아래 가드를 주입한다.
 *
 *   const _isRunningFromThisFile =
 *     convertToFilePath(import.meta.url).includes(globalThis.__vitest_worker__.filepath ?? ...)
 *
 * 그런데 `convertToFilePath` 는 `%20`(공백)만 되돌리고 나머지 퍼센트 인코딩은 그대로 둔다.
 * 브라우저의 `import.meta.url` 에서 한글은 `%E1%84%89…` 로 인코딩돼 있고 비교 대상인
 * `filepath` 는 디코딩된 실제 경로이므로 `includes` 가 항상 false 가 되고,
 * `_test()` 가 등록되지 않아 모든 스토리가 "No test suite found" 로 실패한다.
 *
 * 아래 플러그인은 storybook 변환 결과의 그 가드만 디코딩 + NFC 정규화 비교로 바꾼다.
 * 경로를 ASCII 로만 구성하면 이 플러그인은 필요 없다.
 */
const GUARD = /convertToFilePath\(import\.meta\.url\)\.includes\(([\s\S]*?)\);/;

const decodeStoryPathGuard = {
  name: 'local:storybook-vitest-non-ascii-path-guard',
  transform(code: string, id: string) {
    if (!code.includes('_isRunningFromThisFile')) return null;

    if (!GUARD.test(code)) {
      // 업스트림 구현이 바뀌면 조용히 통과시키지 않고 알린다.
      throw new Error(
        `[${'local:storybook-vitest-non-ascii-path-guard'}] 예상한 가드 패턴을 찾지 못했습니다: ${id}\n` +
          'addon-vitest 가 업데이트되었을 수 있습니다. 이 플러그인이 아직 필요한지 확인하세요.'
      );
    }

    return {
      code: code.replace(
        GUARD,
        (_match, rhs: string) =>
          'decodeURIComponent(convertToFilePath(import.meta.url)).normalize("NFC")' +
          `.includes(String(${rhs}).normalize("NFC"));`
      ),
      map: null,
    };
  },
};

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  test: {
    projects: [
      {
        // 디자인 토큰 드리프트 가드 등 브라우저가 필요 없는 단위 테스트.
        // 스토리 파일(*.stories.tsx)은 아래 storybook 프로젝트가 담당하므로 여기서는 *.test.ts 만 본다.
        extends: true,
        test: {
          name: 'unit',
          environment: 'node',
          include: ['src/**/*.test.ts'],
        },
      },
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({ configDir: path.join(dirname, '.storybook') }),
          // storybookTest 의 transform 결과를 받아 보정하므로 반드시 그 뒤에 온다.
          decodeStoryPathGuard,
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
