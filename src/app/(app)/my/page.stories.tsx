import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, screen, userEvent, within } from 'storybook/test';

import { MY_POSTS, MY_PROFILE } from '@/lib/restaurants';

import { MyPageView } from './MyPageView';

/**
 * FINAL · 05 마이페이지 (woXNT).
 *
 * `page.tsx` 가 아니라 `MyPageView` 를 그린다. 페이지는 Supabase 에서 프로필을 읽는
 * async 서버 컴포넌트라 스토리북에서 그대로 렌더할 수 없다. 디자인 검증에 필요한 건
 * 화면이지 데이터 출처가 아니므로, props 를 받는 쪽을 SSOT 로 둔다.
 */
const meta = {
  component: MyPageView,
  parameters: {
    nextjs: { appDirectory: true },
    layout: 'fullscreen',
  },
  args: {
    nickname: MY_PROFILE.nickname,
    imageUrl: MY_PROFILE.avatarUrl,
    connection: MY_PROFILE.connection,
    postCount: MY_PROFILE.postCount,
    posts: MY_POSTS,
  },
  tags: ['ai-generated'],
} satisfies Meta<typeof MyPageView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: '맛집사냥꾼' })).toBeVisible();
    await expect(canvas.getByText('Google 계정 연결됨')).toBeVisible();

    // 시안 문구가 "내가 쓴 글 7" 이고 목록은 3개다 (시안 값 그대로 유지)
    await expect(canvas.getByRole('heading', { name: '내가 쓴 글 7' })).toBeVisible();
    await expect(canvas.getByRole('heading', { name: '골목 끝 화덕 생선구이' })).toBeVisible();
    await expect(canvas.getByText('2026. 07. 14.')).toBeVisible();

    // 링크가 아니라 BFF 라우트로 POST 해야 세션이 서버에서 폐기된다.
    const logout = canvas.getByRole('button', { name: /로그아웃/ });
    await expect(logout.closest('form')).toHaveAttribute('action', '/api/auth/logout');
  },
};

/** 글마다 삭제 버튼이 있고, 링크 안에 중첩되지 않는다. */
export const DeleteButtons: Story = {
  play: async ({ canvas }) => {
    const remove = canvas.getByRole('button', { name: '골목 끝 화덕 생선구이 삭제' });
    await expect(remove).toBeVisible();

    // 링크 안에 버튼이 들어가면 클릭이 어느 쪽으로 갈지 브라우저마다 달라진다.
    await expect(remove.closest('a')).toBeNull();
  },
};

/** 삭제를 누르면 확인을 먼저 받는다 — 목록의 X 는 오조작이 쉬운 자리다. */
export const DeleteConfirm: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '골목 끝 화덕 생선구이 삭제' }));

    const dialog = await screen.findByRole('dialog');
    await expect(within(dialog).getByText('이 글을 삭제할까요?')).toBeVisible();
    await expect(within(dialog).getByRole('button', { name: '취소' })).toBeVisible();
  },
};

/** 아직 아무 글도 쓰지 않은 사람. 시안에는 없는 파생 상태다. */
export const NoPosts: Story = {
  args: {
    postCount: 0,
    posts: [],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: '내가 쓴 글 0' })).toBeVisible();
    await expect(canvas.getByRole('heading', { name: '아직 쓴 글이 없어요' })).toBeVisible();
  },
};

/** 올린 사진도 구글 계정 사진도 없는 경우 — 기본 아이콘으로 떨어진다. */
export const NoImage: Story = {
  args: {
    imageUrl: null,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: '맛집사냥꾼' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: '프로필 수정' })).toBeVisible();
  },
};
