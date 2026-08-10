import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

import { LoginScreen } from './LoginScreen';

/**
 * FINAL · 04 로그인 페이지 (IxWZk).
 *
 * page.tsx 가 아니라 LoginScreen 을 렌더한다. page 는 searchParams 를 await 하는
 * async 서버 컴포넌트라 Storybook 에서 렌더되지 않는다.
 */
const meta = {
  component: LoginScreen,
  parameters: {
    nextjs: { appDirectory: true },
    layout: 'fullscreen',
  },
  tags: ['ai-generated'],
} satisfies Meta<typeof LoginScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      '이번 주말, 진짜 맛집으로 출발해요'
    );
    await expect(canvas.getByText('광고 없이, 진짜 다녀온 후기만')).toBeVisible();

    // 링크가 아니라 BFF 라우트로 POST 하는 버튼이어야 한다.
    const submit = canvas.getByRole('button', { name: /Google로 시작하기/ });
    await expect(submit).toBeVisible();
    await expect(submit.closest('form')).toHaveAttribute('action', '/api/auth/login');

    await expect(
      canvas.getByText('계속하면 이용약관과 개인정보처리방침에 동의하게 됩니다.')
    ).toBeVisible();
  },
};

/** 보호 경로에서 튕겨 온 뒤, 로그인이 끝나면 원래 가려던 곳으로 돌아간다. */
export const WithNextPath: Story = {
  args: { next: '/my' },
  play: async ({ canvas }) => {
    const submit = canvas.getByRole('button', { name: /Google로 시작하기/ });
    const form = submit.closest('form');
    await expect(form?.querySelector('input[name="next"]')).toHaveValue('/my');
  },
};

/** BFF 라우트가 실패 코드를 붙여 되돌려보낸 상태. */
export const WithError: Story = {
  args: { error: 'exchange_failed' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent(
      '로그인 처리에 실패했어요. 다시 시도해 주세요.'
    );
  },
};
