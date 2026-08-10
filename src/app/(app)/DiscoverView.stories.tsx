import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent } from 'storybook/test';

import { RESTAURANTS } from '@/lib/restaurants';

import { DiscoverView } from './DiscoverView';

/**
 * FINAL · 1／3 맛집 목록페이지 (S7Bce) — 메인 화면.
 *
 * 실제 데이터는 서버 컴포넌트(`page.tsx`)가 Supabase 에서 읽어 넘긴다. 스토리는
 * 시안 목업(`RESTAURANTS`)을 그대로 넣어 "시안과 같은 화면이 나오는가" 를 본다.
 */
const meta = {
  component: DiscoverView,
  parameters: {
    nextjs: { appDirectory: true },
    layout: 'fullscreen',
  },
  args: { restaurants: RESTAURANTS },
  tags: ['ai-generated'],
} satisfies Meta<typeof DiscoverView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      '오늘의 식탁에서숨은 한 끼를 발견해요'
    );
    await expect(canvas.getByText('광고 없이, 이웃이 직접 다녀온 장소만 모았어요.')).toBeVisible();

    // 시안의 카드 4장
    await expect(canvas.getByRole('heading', { name: '황금콩밭' })).toBeVisible();
    await expect(canvas.getByRole('heading', { name: '진미 칼국수' })).toBeVisible();

    // 첫 칩이 선택 상태 (시안: 추천)
    await expect(canvas.getByRole('button', { name: '추천' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  },
};

/** 검색으로 걸러지지 않는 키워드를 넣으면 Empty 로 바뀐다 — 시안에 없는 파생 상태다. */
export const SearchEmpty: Story = {
  play: async ({ canvas }) => {
    const search = canvas.getByLabelText('맛집 검색');
    await userEvent.type(search, '존재하지않는가게');

    await expect(canvas.getByRole('heading', { name: '검색 결과가 없어요' })).toBeVisible();
    await expect(canvas.queryByRole('heading', { name: '황금콩밭' })).not.toBeInTheDocument();
  },
};

/** 아직 아무도 등록하지 않았을 때. 검색 실패와 다른 문구를 쓴다. */
export const NoPlacesYet: Story = {
  args: { restaurants: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: '아직 등록된 맛집이 없어요' })).toBeVisible();
    await expect(canvas.getByText('첫 번째 이웃이 되어 좋았던 한 끼를 나눠주세요.')).toBeVisible();
  },
};

/** 카테고리 칩 선택이 옮겨간다. */
export const CategorySelected: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '데이트' }));

    await expect(canvas.getByRole('button', { name: '데이트' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await expect(canvas.getByRole('button', { name: '추천' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  },
};
