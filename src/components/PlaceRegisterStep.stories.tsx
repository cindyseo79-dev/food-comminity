import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent } from 'storybook/test';

import { PlaceRegisterStep } from './PlaceRegisterStep';

/**
 * FINAL · 07 장소 등록 · 지도 선택 (XaVqa).
 *
 * 지도는 `/api/naver/maps-script` 로 키를 받아 네이버 Dynamic Map SDK 를 띄운다.
 * Storybook 에는 그 라우트가 없어 `NaverMapPicker` 의 실패 폴백이 대신 보인다 —
 * 배치와 상태 전환을 보기 위한 스토리다. 지도를 실제로 움직여 보려면 `npm run dev`.
 */
const meta = {
  component: PlaceRegisterStep,
  parameters: {
    nextjs: { appDirectory: true },
    layout: 'fullscreen',
  },
  args: {
    selected: null,
    initialQuery: '',
    onClose: fn(),
    onSearch: fn(),
    onConfirm: fn(),
  },
  tags: ['ai-generated'],
} satisfies Meta<typeof PlaceRegisterStep>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * 아직 아무 장소도 고르지 않은 첫 화면. 시안에 없는 파생 상태다 —
 * 시안은 이미 고른 뒤 한 장뿐이라 여기서 주소 칸을 채울 근거가 없다.
 *
 * 지도는 서울시청을 비추지만 주소 칸은 비어 있고 등록 버튼은 잠겨 있다 — 사용자가
 * 고르지 않은 기본 위치를 고른 것처럼 취급하지 않는다.
 */
export const Empty: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('장소 등록');
    await expect(canvas.getByLabelText('검색된 장소')).toHaveValue('');
    await expect(
      canvas.getByText('장소를 검색하거나 지도를 움직여 위치를 정해주세요.')
    ).toBeVisible();
    await expect(canvas.getByRole('button', { name: '이 위치로 등록하기' })).toBeDisabled();
  },
};

/** 시안 07 그대로의 상태: 고른 장소의 도로명 주소가 채워지고 등록 버튼이 열린다. */
export const Selected: Story = {
  args: {
    initialQuery: '황금콩밭',
    selected: {
      name: '황금콩밭',
      address: '서울 구로구 경인로35길 12, 1층',
      longitude: 126.8874,
      latitude: 37.4955,
    },
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByLabelText('검색된 장소')).toHaveValue('서울 구로구 경인로35길 12, 1층');
    await expect(canvas.getByText('지도를 움직이면 핀이 가리키는 주소로 바뀌어요.')).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: '이 위치로 등록하기' }));
    // 지도를 움직이지 않았으므로 검색이 준 좌표·주소가 그대로 확정된다.
    await expect(args.onConfirm).toHaveBeenCalledWith(args.selected);
  },
};

/** 검색어를 제출하면 이 화면이 검색하지 않고 시안 08 검색 결과 화면으로 넘긴다. */
export const SearchSubmitted: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.type(canvas.getByLabelText('장소 검색'), '망원동 티라미수');
    await userEvent.click(canvas.getByRole('button', { name: '장소 검색하기' }));

    await expect(args.onSearch).toHaveBeenCalledWith('망원동 티라미수');
  },
};

/** 두 글자 미만이면 넘기지 않고 그 자리에서 막는다 — 빈 결과 화면을 보여주지 않는다. */
export const SearchTooShort: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.type(canvas.getByLabelText('장소 검색'), '황');
    await userEvent.click(canvas.getByRole('button', { name: '장소 검색하기' }));

    await expect(canvas.getByText('장소명을 2자 이상 입력해주세요.')).toBeVisible();
    await expect(args.onSearch).not.toHaveBeenCalled();
  },
};

/** 상단 X 는 게시글 등록 폼으로 돌아간다. */
export const Closed: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: '장소 등록 닫기' }));
    await expect(args.onClose).toHaveBeenCalled();
  },
};
