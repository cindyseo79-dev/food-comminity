import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent } from 'storybook/test';

import { PlaceForm } from './PlaceForm';

/**
 * FINAL · 3／3 맛집 등록페이지 (dNx5v) 의 폼. 수정 화면도 같은 컴포넌트를 쓴다.
 *
 * 시안은 "에러 상태" 한 장뿐이라 값이 채워진 채 에러가 켜져 있다. 실제 폼은 빈 칸에서
 * 시작하므로 저장을 눌러 같은 상태를 만든다 — 아무것도 입력하지 않은 사람에게
 * 빨간 글씨를 먼저 들이밀지 않는다.
 */
const meta = {
  component: PlaceForm,
  parameters: {
    nextjs: { appDirectory: true },
    layout: 'fullscreen',
  },
  tags: ['ai-generated'],
} satisfies Meta<typeof PlaceForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 등록 폼의 첫 화면. 에러 문구는 아직 없다. */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      '좋았던 한 끼를이웃과 나눠주세요'
    );
    await expect(canvas.queryByRole('alert')).not.toBeInTheDocument();

    // FLOW 01 (시안 06 · QMvtW): 아직 장소를 고르기 전이라 버튼 한 개만 있다.
    await expect(canvas.getByRole('button', { name: '장소 입력하기' })).toBeVisible();
    await expect(canvas.queryByLabelText('맛집 주소')).not.toBeInTheDocument();
  },
};

/** 장소 입력하기 → 시안 07 장소 등록 화면. 아직 고른 위치가 없어 등록 버튼이 잠겨 있다. */
export const PlaceRegisterStepOpened: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '장소 입력하기' }));

    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('장소 등록');
    await expect(canvas.getByLabelText('장소 검색')).toBeVisible();
    await expect(canvas.getByLabelText('검색된 장소')).toHaveValue('');
    await expect(canvas.getByRole('button', { name: '이 위치로 등록하기' })).toBeDisabled();
  },
};

/** 07 의 X 로 빠져나오면 폼이 그대로 남아 있다 — 쓰던 본문이 날아가지 않는다. */
export const PlaceRegisterStepClosed: Story = {
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText('맛집 내용'), '두부가 고소하고 반찬도 정갈해요.');
    await userEvent.click(canvas.getByRole('button', { name: '장소 입력하기' }));
    await userEvent.click(canvas.getByRole('button', { name: '장소 등록 닫기' }));

    await expect(canvas.getByLabelText('맛집 내용')).toHaveValue(
      '두부가 고소하고 반찬도 정갈해요.'
    );
  },
};

/** 빈 폼으로 저장하면 시안과 같은 에러 상태가 된다: 사진 없음 · 이름 없음 · 내용 부족 = 3건. */
export const ErrorState: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '저장' }));

    await expect(canvas.getByRole('alert')).toHaveTextContent('필수 항목 3개를 확인해주세요.');
    await expect(canvas.getByText('사진을 1장 이상 추가해주세요.')).toBeVisible();
    await expect(canvas.getByText('맛집 이름을 입력해주세요.')).toBeVisible();
    await expect(canvas.getByText('맛집 내용은 10자 이상 입력해주세요.')).toBeVisible();
  },
};

/** 이름을 채우면 남은 오류가 2건으로 줄고 해당 필드 에러가 사라진다. */
export const NameFixed: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '저장' }));
    await userEvent.type(canvas.getByLabelText('맛집 이름'), '황금콩밭');

    await expect(canvas.getByRole('alert')).toHaveTextContent('필수 항목 2개를 확인해주세요.');
    await expect(canvas.queryByText('맛집 이름을 입력해주세요.')).not.toBeInTheDocument();
  },
};

/** 내용이 10자 미만이면 계속 막힌다 — "필수 입력 + 10자 이상" 규칙. */
export const ContentTooShort: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '저장' }));
    await userEvent.type(canvas.getByLabelText('맛집 내용'), '맛있어요');

    await expect(canvas.getByText('맛집 내용은 10자 이상 입력해주세요.')).toBeVisible();
  },
};

/** 토스트는 닫을 수 있다 — 시안에 닫기 아이콘이 있다. */
export const ToastDismissed: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '저장' }));
    await userEvent.click(canvas.getByRole('button', { name: '알림 닫기' }));

    await expect(canvas.queryByRole('alert')).not.toBeInTheDocument();
  },
};

/** 수정 폼. 기존 값이 채워지고 등록된 사진이 목록에 뜬다. */
export const EditMode: Story = {
  args: {
    place: {
      id: '00000000-0000-4000-8000-000000000000',
      title: '황금콩밭',
      content: '두부가 고소하고 반찬도 정갈해요. 아이와 함께 가기 좋았습니다.',
      address: '서울 마포구 마포대로16길 9',
      imageIds: ['11111111-1111-4111-8111-111111111111'],
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      '기록을 다듬어다시 나눠주세요'
    );
    await expect(canvas.getByLabelText('맛집 이름')).toHaveValue('황금콩밭');
    await expect(canvas.getByText('등록된 사진 1')).toBeVisible();
  },
};

/** 마지막 한 장을 지우면 저장이 막힌다 — 사진은 1장 이상이어야 한다. */
export const LastImageRemoved: Story = {
  args: EditMode.args,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '등록된 사진 1 삭제' }));
    await userEvent.click(canvas.getByRole('button', { name: '저장' }));

    await expect(canvas.getByRole('alert')).toHaveTextContent('필수 항목 1개를 확인해주세요.');
    await expect(canvas.getByText('사진을 1장 이상 추가해주세요.')).toBeVisible();
  },
};
