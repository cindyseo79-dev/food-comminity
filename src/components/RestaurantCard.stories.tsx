import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';

import { RESTAURANTS } from '@/lib/restaurants';

import { RestaurantCard } from './RestaurantCard';

/**
 * 목록 시안(S7Bce)의 맛집 카드.
 *
 * 시안은 `Card/Default` 인스턴스의 본문을 통째로 갈아끼워 가로 배치를 만든다.
 * 코드 `Card` 는 이미지-상단 세로 구조가 고정이라 컨테이너 스타일만 맞춘 별도 컴포넌트다.
 */
const meta = {
  component: RestaurantCard,
  parameters: {
    nextjs: { appDirectory: true },
    layout: 'padded',
  },
  args: { restaurant: RESTAURANTS[0] },
} satisfies Meta<typeof RestaurantCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: '황금콩밭' })).toBeVisible();
    await expect(canvas.getByText('영업 중')).toBeVisible();
    await expect(canvas.getByText('♥ 24')).toBeVisible();
    await expect(canvas.getByRole('link')).toHaveAttribute(
      'href',
      '/restaurants/golden-bean'
    );
  },
};

/** 상태 배지 3종이 모두 나오는 조합. 그리드 안에서의 줄바꿈도 함께 확인한다. */
export const Grid: Story = {
  render: () => (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {RESTAURANTS.map((restaurant) => (
        <li key={restaurant.id}>
          <RestaurantCard restaurant={restaurant} />
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('link')).toHaveLength(4);
    await expect(canvas.getByText('예약 추천')).toBeVisible();
    await expect(canvas.getByText('주차 가능')).toBeVisible();
  },
};

/** 이름이 긴 경우 — 제목은 잘리고 배지는 밀리지 않아야 한다. */
export const LongName: Story = {
  args: {
    restaurant: {
      ...RESTAURANTS[1],
      name: '고씨네 숯불 생선구이 본점 구로디지털단지역점',
    },
  },
};
