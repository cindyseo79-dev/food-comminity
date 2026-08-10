import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent } from 'storybook/test';

import { MY_PROFILE } from '@/lib/restaurants';

import { ProfileEditForm } from './ProfileEditForm';

/**
 * 프로필 수정 화면 — 시안에 없는 파생 화면.
 *
 * 등록 화면(dNx5v)의 상단바·폭·컴포넌트를 그대로 따랐다. `page.tsx` 는 Supabase 에서
 * 프로필을 읽는 async 서버 컴포넌트라 스토리북에서 렌더할 수 없어, props 를 받는
 * 폼 쪽을 SSOT 로 둔다.
 */
const meta = {
  component: ProfileEditForm,
  parameters: {
    nextjs: { appDirectory: true },
    layout: 'fullscreen',
  },
  args: {
    nickname: MY_PROFILE.nickname,
    imageUrl: MY_PROFILE.avatarUrl,
    fallbackImageUrl: MY_PROFILE.avatarUrl,
    hasUploadedImage: true,
  },
  tags: ['ai-generated'],
} satisfies Meta<typeof ProfileEditForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: '닉네임' })).toHaveValue('맛집사냥꾼');
    await expect(canvas.getByRole('button', { name: /저장하기/ })).toBeEnabled();
    await expect(canvas.getByRole('link', { name: '닫기' })).toHaveAttribute('href', '/my');
  },
};

/** 닉네임이 2자 미만이면 저장할 수 없다. 서버도 같은 규칙으로 한 번 더 막는다. */
export const NicknameTooShort: Story = {
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: '닉네임' });

    await userEvent.clear(field);
    await userEvent.type(field, '황');

    await expect(canvas.getByRole('button', { name: /저장하기/ })).toBeDisabled();
  },
};

/** 사진을 한 번도 올린 적 없는 상태 — 되돌릴 기본 사진이 없어 "기본 사진으로" 가 없다. */
export const NoUploadedImage: Story = {
  args: {
    imageUrl: null,
    fallbackImageUrl: null,
    hasUploadedImage: false,
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: '기본 사진으로' })).toBeNull();
    await expect(canvas.getByRole('button', { name: '파일 선택' })).toBeVisible();
  },
};
