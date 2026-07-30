import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

import Home from './page';

const meta = {
  component: Home,
  tags: ['ai-generated'],
} satisfies Meta<typeof Home>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('heading', { name: '음식으로 이어지는 사람들' })
    ).toBeVisible();
  },
};

// Home의 eyebrow 텍스트는 이제 디자인 시스템 `label-lg` variant 를 쓴다.
// font-size-200(14px) × tracking-ds(-0.02em) = -0.28px.
// Tailwind가 컴파일되지 않았거나 tokens.css 가 로드되지 않으면 'normal'이 되어 실패한다.
export const CssCheck: Story = {
  play: async ({ canvas }) => {
    const eyebrow = canvas.getByText('Food Community');
    const style = getComputedStyle(eyebrow);

    await expect(style.fontSize).toBe('14px');
    await expect(style.letterSpacing).toBe('-0.28px');
    // 팔레트 초기화 후에도 시맨틱 토큰이 살아있는지 — color-brand-700 = #A52F12
    await expect(style.color).toBe('rgb(165, 47, 18)');
  },
};
