import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';

import { PlaceSearchStep } from './PlaceSearchStep';

/**
 * FINAL · 08 장소 검색 결과 (CCCIj) 와 FINAL · 09 검색 없음 · 직접 입력 (MllwR).
 *
 * 두 시안은 같은 화면의 두 상태다. 갈리는 건 네이버가 결과를 주느냐뿐이라
 * `/api/naver/places` 응답만 바꿔 두 시안을 모두 만든다.
 */

const NAVER_RESULTS = [
  {
    id: '1',
    name: '카페 레이어드 망원',
    address: '서울 마포구 망원동 57-13',
    roadAddress: '서울 마포구 희우정로 87',
    category: '카페',
    link: '',
    longitude: 126.9018,
    latitude: 37.5561,
  },
  {
    id: '2',
    name: '마포빵',
    address: '서울 마포구 망원동 414-58',
    roadAddress: '서울 마포구 포은로 74',
    category: '베이커리',
    link: '',
    longitude: 126.9032,
    latitude: 37.5548,
  },
  {
    id: '3',
    name: '베리앤밀',
    address: '서울 마포구 성산동 200-1',
    roadAddress: '서울 마포구 월드컵로13길 55',
    category: '디저트',
    link: '',
    longitude: 126.9106,
    latitude: 37.5602,
  },
];

/** `/api/naver/places` 만 가로챈다. 지도 이미지 요청은 그대로 흘려보내 실패 폴백을 그린다. */
function stubPlaces(places: unknown[]) {
  const original = globalThis.fetch;

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.toString();
    if (url.startsWith('/api/naver/places')) {
      return new Response(JSON.stringify({ places }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return original(input, init);
  }) as typeof fetch;

  return () => {
    globalThis.fetch = original;
  };
}

const meta = {
  component: PlaceSearchStep,
  parameters: {
    nextjs: { appDirectory: true },
    layout: 'fullscreen',
  },
  args: {
    initialQuery: '망원동 티라미수',
    onBack: fn(),
    onClose: fn(),
    onSelect: fn(),
    onSelectDirect: fn(),
  },
  tags: ['ai-generated'],
} satisfies Meta<typeof PlaceSearchStep>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 시안 08. 들어오자마자 앞 화면의 검색어로 검색이 끝나 있다. */
export const Results: Story = {
  beforeEach: () => stubPlaces(NAVER_RESULTS),
  play: async ({ canvas }) => {
    await waitFor(async () => {
      await expect(canvas.getByRole('heading', { name: '검색 결과 3개' })).toBeVisible();
    });

    await expect(canvas.getByText('N 네이버 지역검색')).toBeVisible();
    await expect(canvas.getByText('카페 레이어드 망원')).toBeVisible();
    await expect(canvas.getByText('서울 마포구 희우정로 87')).toBeVisible();
    await expect(
      canvas.getByText('원하는 장소를 선택하면 지도에서 위치를 확인할 수 있어요.')
    ).toBeVisible();
  },
};

/** 결과를 고르면 도로명 주소와 좌표가 함께 올라간다 — 07 지도 화면이 이 값으로 그려진다. */
export const ResultSelected: Story = {
  beforeEach: () => stubPlaces(NAVER_RESULTS),
  play: async ({ canvas, args }) => {
    await waitFor(async () => {
      await expect(canvas.getByText('마포빵')).toBeVisible();
    });

    await userEvent.click(canvas.getByRole('button', { name: /마포빵/ }));

    await expect(args.onSelect).toHaveBeenCalledWith({
      name: '마포빵',
      address: '서울 마포구 포은로 74',
      longitude: 126.9032,
      latitude: 37.5548,
    });
  },
};

/** 검색창의 X 는 실제로 입력을 지우고 포커스를 입력으로 돌려준다. */
export const QueryCleared: Story = {
  beforeEach: () => stubPlaces(NAVER_RESULTS),
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('장소 검색');
    await expect(input).toHaveValue('망원동 티라미수');

    await userEvent.click(canvas.getByRole('button', { name: '검색어 지우기' }));

    await expect(input).toHaveValue('');
    await expect(input).toHaveFocus();
  },
};

/** 시안 09. 결과가 없으면 Empty + 장소 직접 입력 카드가 그 자리를 대신한다. */
export const NoResults: Story = {
  args: { initialQuery: '동네친구 키친' },
  beforeEach: () => stubPlaces([]),
  play: async ({ canvas }) => {
    await waitFor(async () => {
      await expect(canvas.getByText('검색 결과가 없어요')).toBeVisible();
    });

    await expect(canvas.getByText('일치하는 장소가 없습니다.')).toBeVisible();
    await expect(canvas.getByText('주소 없이 등록')).toBeVisible();
    // 방금 검색한 말이 직접 입력 칸에 그대로 들어 있다.
    await expect(canvas.getByLabelText('장소명')).toHaveValue('동네친구 키친');
    await expect(canvas.getByText('직접 등록한 장소는 지도 위치가 표시되지 않아요.')).toBeVisible();
  },
};

/** 직접 입력한 장소는 주소가 "등록 대기중" 이다 — 지도에 찍을 좌표가 없다. */
export const DirectInput: Story = {
  args: { initialQuery: '동네친구 키친' },
  beforeEach: () => stubPlaces([]),
  play: async ({ canvas, args }) => {
    await waitFor(async () => {
      await expect(canvas.getByLabelText('장소명')).toBeVisible();
    });

    await userEvent.click(canvas.getByRole('button', { name: '장소명으로 등록하기' }));

    await expect(args.onSelectDirect).toHaveBeenCalledWith({
      name: '동네친구 키친',
      address: '등록 대기중',
    });
  },
};

/** 상단 ← 는 07 장소 등록으로, X 는 게시글 등록 폼으로 나간다 — 목적지가 다르다. */
export const HeaderActions: Story = {
  beforeEach: () => stubPlaces(NAVER_RESULTS),
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: '장소 등록으로 돌아가기' }));
    await expect(args.onBack).toHaveBeenCalled();

    await userEvent.click(canvas.getByRole('button', { name: '장소 검색 닫기' }));
    await expect(args.onClose).toHaveBeenCalled();
  },
};
