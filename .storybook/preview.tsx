import type { Preview } from '@storybook/nextjs-vite'

// 앱의 실제 전역 CSS(Tailwind v4 + --background/--foreground 토큰)를 그대로 불러온다.
// 없으면 스토리에서 Tailwind 클래스가 적용되지 않는다.
import '../src/app/globals.css'

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo'
    }
  },
};

export default preview;